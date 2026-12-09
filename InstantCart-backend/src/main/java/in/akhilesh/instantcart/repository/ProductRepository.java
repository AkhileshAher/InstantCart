package in.akhilesh.instantcart.repository;

import in.akhilesh.instantcart.dto.ProductResponse;
import in.akhilesh.instantcart.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {
    boolean existsByCategoryId(Long categoryId);
    List<Product> findByIsActiveTrueAndNameContainingIgnoreCase(String name);
    List<Product> findByCategoryIdAndIsActiveTrueAndNameContainingIgnoreCase(Long categoryId, String name);

    List<Product> findByStockGreaterThan(int stock);

    long countByStockLessThanEqual(Integer stock);
}
