
package in.akhilesh.instantcart.repository;

import in.akhilesh.instantcart.entity.Payment;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByRazorpayOrderIdAndUserId(
            String razorpayOrderId,
            Long userId
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT p FROM Payment p
        WHERE p.razorpayOrderId = :razorpayOrderId
        AND p.user.id = :userId
    """)
    Optional<Payment> findForVerification(
            @Param("razorpayOrderId") String razorpayOrderId,
            @Param("userId") Long userId
    );
}
