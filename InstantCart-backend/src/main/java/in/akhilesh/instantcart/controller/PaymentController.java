
package in.akhilesh.instantcart.controller;

import in.akhilesh.instantcart.dto.*;
import in.akhilesh.instantcart.entity.User;
import in.akhilesh.instantcart.payload.ApiResponse;
import in.akhilesh.instantcart.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/create-order")
    public ResponseEntity<ApiResponse<CreatePaymentResponse>> createOrder(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody CreatePaymentRequest request
    ) throws Exception {

        CreatePaymentResponse response =
                paymentService.createPayment(user, request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse<>(
                        true,
                        LocalDateTime.now(),
                        HttpStatus.CREATED.value(),
                        "Payment order created successfully",
                        response
                ));
    }

    @PostMapping("/verify")
    public ResponseEntity<ApiResponse<VerifyPaymentResponse>> verifyPayment(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody VerifyPaymentRequest request
    ) throws Exception {

        VerifyPaymentResponse response =
                paymentService.verifyPayment(user, request);

        return ResponseEntity.ok(
                new ApiResponse<>(
                        true,
                        LocalDateTime.now(),
                        HttpStatus.OK.value(),
                        "Payment verified successfully",
                        response
                )
        );
    }
}
