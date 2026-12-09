package in.akhilesh.instantcart.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AdminDashboardResponse {

    private long totalOrders;
    private long totalUsers;
    private long totalProducts;
    private long outOfStock;

    private List<RecentOrderSummary> recentOrders;
}
