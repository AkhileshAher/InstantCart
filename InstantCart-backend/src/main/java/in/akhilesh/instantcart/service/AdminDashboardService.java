
package in.akhilesh.instantcart.service;

import in.akhilesh.instantcart.dto.AdminDashboardResponse;
import in.akhilesh.instantcart.dto.RecentOrderSummary;
import in.akhilesh.instantcart.entity.Order;
import in.akhilesh.instantcart.entity.User;
import in.akhilesh.instantcart.repository.OrderRepository;
import in.akhilesh.instantcart.repository.ProductRepository;
import in.akhilesh.instantcart.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminDashboardService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public AdminDashboardResponse getDashboardData() {

        long totalOrders = orderRepository.count();

        long totalUsers = userRepository.count();

        long totalProducts = productRepository.count();

        long outOfStock = productRepository.countByStockLessThanEqual(0);

        List<RecentOrderSummary> recentOrders =
                orderRepository.findTop5ByOrderByCreatedAtDesc()
                        .stream()
                        .map(this::mapToRecentOrder)
                        .toList();

        return new AdminDashboardResponse(
                totalOrders,
                totalUsers,
                totalProducts,
                outOfStock,
                recentOrders
        );
    }

    private RecentOrderSummary mapToRecentOrder(Order order) {

        User customer = order.getUser();

        String customerName = customer != null
                ? customer.getUsername()
                : "Unknown Customer";

        String customerEmail = customer != null
                ? customer.getEmail()
                : "";

        int itemsCount = order.getItems() != null
                ? order.getItems().size()
                : 0;

        String status = order.getStatus() != null
                ? order.getStatus().name()
                : "UNKNOWN";

        return new RecentOrderSummary(
                order.getId(),
                customerName,
                customerEmail,
                itemsCount,
                order.getTotal(),
                status,
                order.getCreatedAt()
        );
    }
}
