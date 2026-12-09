
package in.akhilesh.instantcart.service;

import in.akhilesh.instantcart.dto.OrderResponse;
import in.akhilesh.instantcart.dto.PlaceOrderRequest;
import in.akhilesh.instantcart.entity.*;
import in.akhilesh.instantcart.repository.AddressRepository;
import in.akhilesh.instantcart.repository.CartItemRepository;
import in.akhilesh.instantcart.repository.DeliveryPartnerRepository;
import in.akhilesh.instantcart.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class OrderService {

    private static final double TAX_RATE = 0.05;
    private static final double FREE_DELIVERY_THRESHOLD = 500.0;
    private static final double DELIVERY_FEE = 40.0;

    private static final Set<OrderStatus> PARTNER_STATUSES =
            EnumSet.of(
                    OrderStatus.PICKED_UP,
                    OrderStatus.OUT_FOR_DELIVERY
            );

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final OrderRepository orders;
    private final AddressRepository addresses;
    private final CartItemRepository carts;
    private final DeliveryPartnerRepository partners;

    // ---------------- CUSTOMER ----------------

    @Transactional(readOnly = true)
    public List<OrderResponse> getAllOrder(User user) {
        return orders.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(o -> OrderResponse.from(o, true))
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getUserOrder(User user, Long id) {
        return orders.findByIdAndUserId(id, user.getId())
                .map(o -> OrderResponse.from(o, true))
                .orElseThrow(() ->
                        new RuntimeException("Order Not Found")
                );
    }

    // COD checkout only
    @Transactional
    public Order place(User user, PlaceOrderRequest req) {

        if (req.paymentMethod() != PaymentMethod.COD) {
            throw new RuntimeException(
                    "Online payments must be completed through Razorpay"
            );
        }

        return createOrder(user, req, PaymentStatus.PENDING);
    }

    // Online payment checkout only
    @Transactional
    public Order placePaid(User user, PlaceOrderRequest req) {

        if (req.paymentMethod() == null ||
                req.paymentMethod() == PaymentMethod.COD) {
            throw new RuntimeException("Invalid online payment method");
        }

        return createOrder(user, req, PaymentStatus.PAID);
    }

    private Order createOrder(
            User user,
            PlaceOrderRequest req,
            PaymentStatus paymentStatus
    ) {

        Address address = addresses.findByIdAndUserId(
                req.addressId(),
                user.getId()
        ).orElseThrow(() ->
                new RuntimeException("Address Not Found")
        );

        List<CartItem> cart = carts.findByUserId(user.getId());

        if (cart.isEmpty()) {
            throw new RuntimeException("Cart is Empty");
        }

        Order order = new Order();

        order.setUser(user);
        order.setOrderNumber(generateOrderNumber());
        order.setDeliveryOtp(
                String.format("%04d", SECURE_RANDOM.nextInt(10000))
        );
        order.setPaymentMethod(req.paymentMethod());
        order.setPaymentStatus(paymentStatus);
        order.setShippingAddress(snapshotOf(address, user));

        // Validate all cart items before reducing any stock.
        for (CartItem cartItem : cart) {

            Product product = cartItem.getProduct();

            if (!Boolean.TRUE.equals(product.getIsActive())) {
                throw new RuntimeException(
                        product.getName() + " is currently unavailable"
                );
            }

            if (cartItem.getQuantity() == null ||
                    cartItem.getQuantity() <= 0) {
                throw new RuntimeException(
                        "Invalid quantity for " + product.getName()
                );
            }

            if (product.getStock() == null ||
                    product.getStock() < cartItem.getQuantity()) {
                throw new RuntimeException(
                        product.getName() +
                                " is not available in the requested quantity"
                );
            }
        }

        // Create order items and reduce stock.
        for (CartItem cartItem : cart) {

            Product product = cartItem.getProduct();

            product.setStock(
                    product.getStock() - cartItem.getQuantity()
            );

            order.addItem(
                    OrderItem.from(product, cartItem.getQuantity())
            );
        }

        double discountedSubtotal = order.getItems()
                .stream()
                .mapToDouble(OrderItem::getLineTotal)
                .sum();

        discountedSubtotal = round(discountedSubtotal);

        double deliveryFee =
                discountedSubtotal >= FREE_DELIVERY_THRESHOLD
                        ? 0.0
                        : DELIVERY_FEE;

        double tax = round(discountedSubtotal * TAX_RATE);

        order.setDeliveryFee(deliveryFee);
        order.setTax(tax);

        order.calculateTotals();

        order.addStatusHistory(
                OrderStatus.PLACED,
                "Order placed"
        );

        // Remove purchased cart items.
        carts.deleteAll(cart);

        return orders.save(order);
    }

    // ---------------- PAYMENT AMOUNT ----------------

    @Transactional(readOnly = true)
    public long calculateCartAmountInPaise(User user) {

        List<CartItem> cart = carts.findByUserId(user.getId());

        if (cart.isEmpty()) {
            throw new RuntimeException("Cart is Empty");
        }

        double subtotal = 0.0;

        for (CartItem item : cart) {

            Product product = item.getProduct();

            if (!Boolean.TRUE.equals(product.getIsActive())) {
                throw new RuntimeException(
                        product.getName() + " is unavailable"
                );
            }

            if (item.getQuantity() == null ||
                    item.getQuantity() <= 0) {
                throw new RuntimeException(
                        "Invalid product quantity"
                );
            }

            if (product.getStock() == null ||
                    product.getStock() < item.getQuantity()) {
                throw new RuntimeException(
                        product.getName() + " is unavailable"
                );
            }

            double price = product.getPrice();

            int discount =
                    product.getDiscountPercent() == null
                            ? 0
                            : product.getDiscountPercent();

            if (price < 0 || discount < 0 || discount > 100) {
                throw new RuntimeException(
                        "Invalid pricing for " + product.getName()
                );
            }

            double lineTotal = price
                    * (1 - discount / 100.0)
                    * item.getQuantity();

            // Same rounding as OrderItem.from().
            subtotal += round(lineTotal);
        }

        subtotal = round(subtotal);

        double delivery =
                subtotal >= FREE_DELIVERY_THRESHOLD
                        ? 0.0
                        : DELIVERY_FEE;

        double tax = round(subtotal * TAX_RATE);

        double total = subtotal + delivery + tax;

        return Math.round(total * 100.0);
    }

    // ---------------- CUSTOMER CANCELLATION ----------------

    @Transactional
    public Order cancel(User user, Long orderId) {

        Order order = orders.findByIdAndUserId(
                orderId,
                user.getId()
        ).orElseThrow(() ->
                new RuntimeException("Order Not Found")
        );

        if (order.getStatus() != OrderStatus.PLACED &&
                order.getStatus() != OrderStatus.CONFIRMED) {
            throw new RuntimeException(
                    "Order can no longer be cancelled"
            );
        }

        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new RuntimeException("Order already cancelled");
        }

        restoreStock(order);

        order.addStatusHistory(
                OrderStatus.CANCELLED,
                "Cancelled by customer"
        );

        return order;
    }

    // ---------------- ADMIN ----------------

    @Transactional
    public Order assignPartner(Long orderId, Long partnerId) {

        Order order = find(orderId);

        ensureOpen(order);

        DeliveryPartner partner = partners.findById(partnerId)
                .orElseThrow(() ->
                        new RuntimeException("Delivery partner not found")
                );

        if (!Boolean.TRUE.equals(partner.getIsActive())) {
            throw new RuntimeException(
                    "Delivery partner is inactive"
            );
        }

        order.setDeliveryPartner(partner);

        order.addStatusHistory(
                order.getStatus(),
                "Assigned to " + partner.getName()
        );

        return order;
    }

    @Transactional
    public Order updateStatus(
            Long orderId,
            OrderStatus status,
            String note
    ) {

        Order order = find(orderId);

        ensureOpen(order);

        if (status == null) {
            throw new RuntimeException("Invalid order status");
        }

        if (status == OrderStatus.CANCELLED) {
            restoreStock(order);
        }

        order.addStatusHistory(status, note);

        return order;
    }

    // ---------------- DELIVERY PARTNER ----------------

    @Transactional
    public Order partnerUpdateStatus(
            Long partnerId,
            Long orderId,
            OrderStatus status
    ) {

        if (!PARTNER_STATUSES.contains(status)) {
            throw new RuntimeException(
                    "Partners can only set PICKED_UP or OUT_FOR_DELIVERY"
            );
        }

        Order order = findForPartner(partnerId, orderId);

        ensureOpen(order);

        order.addStatusHistory(
                status,
                "Updated by delivery partner"
        );

        return order;
    }

    @Transactional
    public Order updateLocation(
            Long partnerId,
            Long orderId,
            double lat,
            double lng
    ) {

        Order order = findForPartner(partnerId, orderId);

        ensureOpen(order);

        if (lat < -90 || lat > 90 ||
                lng < -180 || lng > 180) {
            throw new RuntimeException("Invalid location coordinates");
        }

        LiveLocation location = new LiveLocation();

        location.setLat(lat);
        location.setLng(lng);

        order.setLiveLocation(location);

        return order;
    }

    @Transactional
    public Order deliver(
            Long partnerId,
            Long orderId,
            String otp
    ) {

        Order order = findForPartner(partnerId, orderId);

        ensureOpen(order);

        if (order.getStatus() != OrderStatus.OUT_FOR_DELIVERY) {
            throw new RuntimeException(
                    "Order is not out for delivery"
            );
        }

        if (order.getDeliveryOtp() == null ||
                !order.getDeliveryOtp().equals(otp)) {
            throw new RuntimeException("Invalid OTP");
        }

        if (order.getPaymentMethod() == PaymentMethod.COD) {
            order.setPaymentStatus(PaymentStatus.PAID);
        }

        order.addStatusHistory(
                OrderStatus.DELIVERED,
                "Delivered with OTP"
        );

        return order;
    }

    // ---------------- HELPERS ----------------

    private Order find(Long id) {
        return orders.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Order Not Found")
                );
    }

    private Order findForPartner(Long partnerId, Long orderId) {
        return orders.findByIdAndDeliveryPartnerId(
                orderId,
                partnerId
        ).orElseThrow(() ->
                new RuntimeException("Order Not Found")
        );
    }

    private void ensureOpen(Order order) {
        if (order.getStatus() == OrderStatus.DELIVERED ||
                order.getStatus() == OrderStatus.CANCELLED) {
            throw new RuntimeException(
                    "Order is already " + order.getStatus()
            );
        }
    }

    private void restoreStock(Order order) {
        for (OrderItem item : order.getItems()) {

            Product product = item.getProduct();

            if (product != null) {
                product.setStock(
                        product.getStock() + item.getQuantity()
                );
            }
        }
    }

    private ShippingAddress snapshotOf(
            Address address,
            User user
    ) {

        ShippingAddress shippingAddress = new ShippingAddress();

        shippingAddress.setName(user.getUsername());
        shippingAddress.setPhone(user.getPhone());
        shippingAddress.setAddress(address.getAddressLine());
        shippingAddress.setCity(address.getCity());
        shippingAddress.setState(address.getState());
        shippingAddress.setZip(address.getZip());
        shippingAddress.setLat(address.getLat());
        shippingAddress.setLng(address.getLng());

        return shippingAddress;
    }

    private String generateOrderNumber() {
        return "IC" + System.currentTimeMillis()
                + SECURE_RANDOM.nextInt(1000, 10000);
    }

    private double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}
