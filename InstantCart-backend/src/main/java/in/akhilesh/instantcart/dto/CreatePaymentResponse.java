
package in.akhilesh.instantcart.dto;

public record CreatePaymentResponse(
        String razorpayOrderId,
        String keyId,
        Long amount,
        String currency
) {}
