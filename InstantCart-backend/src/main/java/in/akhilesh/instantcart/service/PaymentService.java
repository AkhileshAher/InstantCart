
package in.akhilesh.instantcart.service;

import com.razorpay.RazorpayClient;
import com.razorpay.Utils;
import in.akhilesh.instantcart.config.RazorpayProperties;
import in.akhilesh.instantcart.dto.*;
import in.akhilesh.instantcart.entity.*;
import in.akhilesh.instantcart.repository.AddressRepository;
import in.akhilesh.instantcart.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.json.JSONObject;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final RazorpayProperties properties;
    private final PaymentRepository paymentRepository;
    private final AddressRepository addressRepository;
    private final OrderService orderService;

    // ---------------- CREATE PAYMENT ----------------

    @Transactional
    public CreatePaymentResponse createPayment(
            User user,
            CreatePaymentRequest request
    ) throws Exception {

        // Validate address ownership first.
        addressRepository.findByIdAndUserId(
                request.addressId(),
                user.getId()
        ).orElseThrow(() ->
                new RuntimeException("Address not found")
        );

        // Calculate amount on backend.
        long amountPaise =
                orderService.calculateCartAmountInPaise(user);

        if (amountPaise <= 0) {
            throw new RuntimeException("Invalid payment amount");
        }

        RazorpayClient client = new RazorpayClient(
                properties.keyId(),
                properties.keySecret()
        );

        JSONObject options = new JSONObject();

        options.put("amount", amountPaise);
        options.put("currency", "INR");
        options.put(
                "receipt",
                "IC_" + user.getId() + "_" + System.currentTimeMillis()
        );

        com.razorpay.Order razorpayOrder =
                client.orders.create(options);

        Payment payment = new Payment();

        payment.setUser(user);
        payment.setRazorpayOrderId(
                razorpayOrder.get("id")
        );
        payment.setAmountPaise(amountPaise);
        payment.setCurrency("INR");
        payment.setAddressId(request.addressId());
        payment.setStatus(GatewayPaymentStatus.CREATED);

        paymentRepository.save(payment);

        return new CreatePaymentResponse(
                payment.getRazorpayOrderId(),
                properties.keyId(),
                amountPaise,
                "INR"
        );
    }

    // ---------------- VERIFY PAYMENT ----------------

    @Transactional
    public VerifyPaymentResponse verifyPayment(
            User user,
            VerifyPaymentRequest request
    ) throws Exception {

        Payment payment = paymentRepository
                .findForVerification(
                        request.razorpayOrderId(),
                        user.getId()
                )
                .orElseThrow(() ->
                        new RuntimeException("Payment not found")
                );

        // Idempotency.
        if (payment.getStatus() == GatewayPaymentStatus.SUCCESS) {

            if (payment.getOrder() == null) {
                throw new RuntimeException(
                        "Payment is successful but order is missing"
                );
            }

            return new VerifyPaymentResponse(
                    "SUCCESS",
                    "Payment already verified",
                    OrderResponse.from(payment.getOrder(), true)
            );
        }

        if (payment.getStatus() != GatewayPaymentStatus.CREATED) {
            throw new RuntimeException(
                    "Payment cannot be verified"
            );
        }

        // Verify Razorpay signature.
        JSONObject attributes = new JSONObject();

        attributes.put(
                "razorpay_order_id",
                request.razorpayOrderId()
        );

        attributes.put(
                "razorpay_payment_id",
                request.razorpayPaymentId()
        );

        attributes.put(
                "razorpay_signature",
                request.razorpaySignature()
        );

        boolean verified = Utils.verifyPaymentSignature(
                attributes,
                properties.keySecret()
        );

        if (!verified) {
            throw new RuntimeException(
                    "Invalid payment signature"
            );
        }

        // Fetch payment directly from Razorpay.
        RazorpayClient client = new RazorpayClient(
                properties.keyId(),
                properties.keySecret()
        );

        com.razorpay.Payment razorpayPayment =
                client.payments.fetch(
                        request.razorpayPaymentId()
                );

        String razorpayStatus =
                razorpayPayment.get("status");

        long paidAmount = ((Number)
                razorpayPayment.get("amount")).longValue();

        String paidCurrency =
                razorpayPayment.get("currency");

        String razorpayOrderId =
                razorpayPayment.get("order_id");

        // Verify Razorpay order association.
        if (!request.razorpayOrderId().equals(razorpayOrderId)) {
            throw new RuntimeException(
                    "Payment order ID mismatch"
            );
        }

        // Verify captured status.
        if (!"captured".equals(razorpayStatus)) {
            throw new RuntimeException(
                    "Payment has not been captured"
            );
        }

        // Verify amount.
        if (paidAmount != payment.getAmountPaise()) {
            throw new RuntimeException(
                    "Payment amount mismatch"
            );
        }

        // Verify currency.
        if (!payment.getCurrency().equalsIgnoreCase(paidCurrency)) {
            throw new RuntimeException(
                    "Payment currency mismatch"
            );
        }

        // Check the cart total before creating the order.
        long currentAmount =
                orderService.calculateCartAmountInPaise(user);

        if (currentAmount != payment.getAmountPaise()) {
            throw new RuntimeException(
                    "Cart total changed. Contact support before retrying."
            );
        }

        // Create application order after payment verification.
        PlaceOrderRequest orderRequest =
                new PlaceOrderRequest(
                        payment.getAddressId(),
                        PaymentMethod.CARD
                );

        Order order = orderService.placePaid(
                user,
                orderRequest
        );

        // Update payment record.
        payment.setRazorpayPaymentId(
                request.razorpayPaymentId()
        );

        payment.setOrder(order);
        payment.setStatus(GatewayPaymentStatus.SUCCESS);
        payment.setPaidAt(LocalDateTime.now());

        paymentRepository.save(payment);

        return new VerifyPaymentResponse(
                "SUCCESS",
                "Payment verified and order placed successfully",
                OrderResponse.from(order, true)
        );
    }
}
