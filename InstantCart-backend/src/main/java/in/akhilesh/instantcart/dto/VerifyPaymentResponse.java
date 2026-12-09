
package in.akhilesh.instantcart.dto;

public record VerifyPaymentResponse(
        String paymentStatus,
        String message,
        OrderResponse order
) {}
