
package in.akhilesh.instantcart.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "order_items")
@Getter
@Setter
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id")
    private Product product;

    private String productName;

    private Double unitPrice;

    private Integer discountPercent = 0;

    private Integer quantity;

    private Double lineTotal;

    public static OrderItem from(Product product, int quantity) {

        OrderItem item = new OrderItem();

        item.setProduct(product);
        item.setProductName(product.getName());
        item.setUnitPrice(product.getPrice());

        int discount = product.getDiscountPercent() == null
                ? 0
                : product.getDiscountPercent();

        item.setDiscountPercent(discount);
        item.setQuantity(quantity);

        double discountedPrice =
                product.getPrice() * (1 - discount / 100.0);

        double lineTotal = discountedPrice * quantity;

        item.setLineTotal(
                Math.round(lineTotal * 100.0) / 100.0
        );

        return item;
    }
}
