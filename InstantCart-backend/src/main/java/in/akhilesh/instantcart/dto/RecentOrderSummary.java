package in.akhilesh.instantcart.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RecentOrderSummary {

    private Long id;
    private String customerName;
    private String customerEmail;
    private Integer itemsCount;
    private Double total;
    private String status;
    private LocalDateTime createdAt;
}
