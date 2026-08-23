package com.shophub.product.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "products")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "external_id", unique = true)
    private Integer externalId;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, length = 50)
    private String category;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(name = "discount_percentage", precision = 5, scale = 2)
    private BigDecimal discountPercentage;

    @Column(precision = 3, scale = 2)
    private BigDecimal rating;

    @Column(columnDefinition = "INTEGER DEFAULT 0")
    private Integer stock;

    @Column(length = 100)
    private String brand;

    @Column(length = 50)
    private String sku;

    @Column(precision = 8, scale = 2)
    private BigDecimal weight;

    @Column(columnDefinition = "TEXT")
    private String thumbnail;

    @Column(columnDefinition = "TEXT[]")
    private String[] images;

    @Column(columnDefinition = "TEXT[]")
    private String[] tags;

    @Column(name = "availability_status", length = 20)
    private String availabilityStatus;

    @Column(name = "shipping_info", length = 200)
    private String shippingInfo;

    @Column(name = "warranty_info", length = 200)
    private String warrantyInfo;

    @Column(name = "return_policy", length = 200)
    private String returnPolicy;

    @Column(name = "minimum_order_qty")
    private Integer minimumOrderQty;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private String dimensions;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private String meta;

    // pgvector embedding column (1536 dimensions for nomic-embed-text)
    // insertable=false: sync does not populate embeddings; they are set by the embedding pipeline
    @Column(name = "embedding", columnDefinition = "vector(1536)", insertable = false, updatable = false)
    private String embedding;

    @Column(name = "synced_at")
    private LocalDateTime syncedAt;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
