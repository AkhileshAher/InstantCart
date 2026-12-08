package in.akhilesh.instantcart.specification;

import in.akhilesh.instantcart.entity.Product;
import org.springframework.data.jpa.domain.Specification;

public class ProductSpecification {

    public static Specification<Product> hasCategory(String category) {
        return (root, query, cb) -> {
            if (category == null || category.isBlank()) {
                return cb.conjunction();
            }

            return cb.equal(
                    cb.lower(root.get("category").get("name")),
                    category.toLowerCase()
            );
        };
    }

    public static Specification<Product> hasSearch(String search) {
        return (root, query, cb) -> {
            if (search == null || search.isBlank()) {
                return cb.conjunction();
            }

            String keyword = "%" + search.toLowerCase() + "%";

            return cb.or(
                    cb.like(cb.lower(root.get("name")), keyword),
                    cb.like(cb.lower(root.get("description")), keyword)
            );
        };
    }

    public static Specification<Product> hasMinPrice(Double minPrice) {
        return (root, query, cb) ->
                minPrice == null
                        ? cb.conjunction()
                        : cb.greaterThanOrEqualTo(
                        root.get("price"), minPrice
                );
    }

    public static Specification<Product> hasMaxPrice(Double maxPrice) {
        return (root, query, cb) ->
                maxPrice == null
                        ? cb.conjunction()
                        : cb.lessThanOrEqualTo(
                        root.get("price"), maxPrice
                );
    }

    public static Specification<Product> isActive() {
        return (root, query, cb) ->
                cb.isTrue(root.get("isActive"));
    }
}

