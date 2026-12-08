package in.akhilesh.instantcart.service;

import in.akhilesh.instantcart.dto.ProductRequest;
import in.akhilesh.instantcart.dto.ProductResponse;
import in.akhilesh.instantcart.entity.Product;
import in.akhilesh.instantcart.repository.CategoryRepository;
import in.akhilesh.instantcart.repository.ProductRepository;
import in.akhilesh.instantcart.specification.ProductSpecification;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepo;
    private final CategoryRepository categoryRepo;


    public List<ProductResponse> popularProducts(Integer limit) {
        Page<Product> productPage =
                productRepo.findAll(PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "rating")));

        return productPage.getContent()
                .stream()
                .map(ProductResponse::from)
                .toList();
    }

    public List<ProductResponse> getFlashDeals() {
        return productRepo
                .findByStockGreaterThan(100)
                .stream()
                .filter(p -> p.getDiscountPercent() > 10)
                .sorted(Comparator.comparing(Product::getDiscountPercent).reversed())
                .map(ProductResponse::from)
                .toList();
    }

    public List<ProductResponse> filterProducts(String sort, String search, String category, Double minPrice, Double maxPrice) {
        Specification<Product> spec = Specification.allOf(
                ProductSpecification.isActive(),
                ProductSpecification.hasCategory(category),
                ProductSpecification.hasSearch(search),
                ProductSpecification.hasMinPrice(minPrice),
                ProductSpecification.hasMaxPrice(maxPrice)
        );

        Sort sorting = Sort.unsorted();

        if (sort != null && !sort.isBlank()) {
            switch (sort.toLowerCase()) {
                case "price_asc" -> sorting = Sort.by("price").ascending();

                case "price_desc" -> sorting = Sort.by("price").descending();

                case "name_asc" -> sorting = Sort.by("name").ascending();

                case "name_desc" -> sorting = Sort.by("name").descending();

                case "newest" -> sorting = Sort.by("createdAt").descending();
            }
        }

        return productRepo.findAll(spec, sorting)
                .stream()
                .map(ProductResponse::from)
                .toList();
    }

    public List<ProductResponse> searchProducts(Long categoryId, String q) {
        List<Product> result = (categoryId == null)
                ? productRepo.findByIsActiveTrueAndNameContainingIgnoreCase(q)
                : productRepo.findByCategoryIdAndIsActiveTrueAndNameContainingIgnoreCase(categoryId, q);
        return result.stream().map(ProductResponse::from).toList();
    }

    public ProductResponse getProduct(Long id) {
        Product product = productRepo.findById(id)
                .filter(Product::getIsActive)
                .orElseThrow(() -> new RuntimeException("Product not Found"));
        return ProductResponse.from(product);
    }

    public List<ProductResponse> getAllAdminProducts() {
        return productRepo.findAll().stream().map(ProductResponse::from).toList();
    }

    public ProductResponse createProduct(@Valid ProductRequest req) {
        Product product = new Product();
        apply(product, req);
        return ProductResponse.from(productRepo.save(product));
    }

    public ProductResponse updateProduct(Long id, @Valid ProductRequest req) {
        Product product = productRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Product Not Found"));
        apply(product, req);
        return ProductResponse.from(productRepo.save(product));
    }

    public void deleteProduct(Long id) {
        Product product = productRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Product Not Found"));
        product.setIsActive(false);
        productRepo.save(product);
    }

    private void apply(Product p, ProductRequest r) {
        p.setCategory(categoryRepo.findById(r.categoryId())
                .orElseThrow(() -> new RuntimeException("Category Not Found")));
        p.setName(r.name());
        p.setDescription(r.description() == null ? "" : r.description());
        p.setPrice(r.price());
        p.setOriginalPrice(r.originalPrice() == null ? r.price() : r.originalPrice());
        p.setDiscountPercent(r.discountPercent() == null ? 0 : r.discountPercent());
        p.setImage(r.image());
        p.setUnit(r.unit() == null ? "piece" : r.unit());
        p.setStock(r.stock() == null ? 0 : r.stock());
        p.setIsOrganic(Boolean.TRUE.equals(r.isOrganic()));
    }
}