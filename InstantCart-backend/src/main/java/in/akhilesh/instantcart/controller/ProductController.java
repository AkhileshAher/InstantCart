package in.akhilesh.instantcart.controller;

import in.akhilesh.instantcart.dto.ProductRequest;
import in.akhilesh.instantcart.dto.ProductResponse;
import in.akhilesh.instantcart.payload.ApiResponse;
import in.akhilesh.instantcart.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    // ---------- public ----------

    @GetMapping("/popular")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> popularProducts(@RequestParam Integer limit) {
        List<ProductResponse> productResponses = productService.popularProducts(limit);
        return ResponseEntity.status(HttpStatus.OK)
                .body(new ApiResponse<>(
                        true,
                        LocalDateTime.now(),
                        HttpStatus.OK.value(),
                        "Popular Products fetched Successfully",
                        productResponses
                ));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> search(@RequestParam(required = false) Long categoryId,
                                                                     @RequestParam(defaultValue = "") String q) {
        List<ProductResponse> productResponses = productService.searchProducts(categoryId, q);
        return ResponseEntity.status(HttpStatus.OK)
                .body(new ApiResponse<>(
                        true,
                        LocalDateTime.now(),
                        HttpStatus.OK.value(),
                        "All Products fetched Successfully",
                        productResponses
                ));
    }

    @GetMapping("/filter")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> getProducts(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) String sort
    ) {
        List<ProductResponse> products = productService.filterProducts(
                sort,
                search,
                category,
                minPrice,
                maxPrice
        );

        return ResponseEntity.status(HttpStatus.OK)
                .body(new ApiResponse<>(
                        true,
                        LocalDateTime.now(),
                        HttpStatus.OK.value(),
                        "Popular Products fetched Successfully",
                        products
                ));

    }

    @GetMapping("/flash-deals")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> getFlashDeals() {
        List<ProductResponse> flashDeals = productService.getFlashDeals();
        return ResponseEntity.status(HttpStatus.OK)
                .body(new ApiResponse<>(
                        true,
                        LocalDateTime.now(),
                        HttpStatus.OK.value(),
                        "Popular Products fetched Successfully",
                        flashDeals
                ));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductResponse>> getProduct(@PathVariable Long id) {
        ProductResponse product = productService.getProduct(id);
        return ResponseEntity.status(HttpStatus.OK)
                .body(new ApiResponse<>(
                        true,
                        LocalDateTime.now(),
                        HttpStatus.OK.value(),
                        "Products fetched Successfully",
                        product
                ));
    }

    // ---------- admin ----------

    /**
     * Includes inactive products, for the admin panel.
     */
    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> getAllForAdmin() {
        List<ProductResponse> allAdminProducts = productService.getAllAdminProducts();
        return ResponseEntity.status(HttpStatus.OK)
                .body(new ApiResponse<>(
                        true,
                        LocalDateTime.now(),
                        HttpStatus.OK.value(),
                        "All Admin Products fetched Successfully",
                        allAdminProducts
                ));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public ResponseEntity<ApiResponse<ProductResponse>> create(@Valid @RequestBody ProductRequest req) {
        ProductResponse product = productService.createProduct(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse<>(
                        true,
                        LocalDateTime.now(),
                        HttpStatus.CREATED.value(),
                        "Product created Successfully",
                        product
                ));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ProductResponse>> update(@PathVariable Long id, @Valid @RequestBody ProductRequest req) {
        ProductResponse updatedProduct = productService.updateProduct(id, req);
        return ResponseEntity.status(HttpStatus.OK)
                .body(new ApiResponse<>(
                        true,
                        LocalDateTime.now(),
                        HttpStatus.OK.value(),
                        "Product updated Successfully",
                        updatedProduct
                ));
    }

    /**
     * Soft delete: the product is hidden but old orders keep working.
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public ResponseEntity<ApiResponse<Object>> delete(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.status(HttpStatus.OK)
                .body(new ApiResponse<>(
                        true,
                        LocalDateTime.now(),
                        HttpStatus.OK.value(),
                        "Product deleted Successfully",
                        null
                ));
    }


}
