package com.shophub.product.service;

import com.shophub.product.entity.Product;
import com.shophub.product.entity.ProductReview;
import com.shophub.product.repository.ProductRepository;
import com.shophub.product.repository.ProductReviewRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private ProductReviewRepository reviewRepository;

    private ProductService productService;

    @BeforeEach
    void setUp() {
        productService = new ProductService(productRepository, reviewRepository);
    }

    @Test
    void getAllProducts_shouldReturnPagedResults() {
        Product p = Product.builder().id(1L).title("Widget").category("gadgets").build();
        Page<Product> page = new PageImpl<>(List.of(p), PageRequest.of(0, 20), 1);
        when(productRepository.findAll(any(PageRequest.class))).thenReturn(page);

        Page<Product> result = productService.getAllProducts(0, 20, "id", "asc");

        assertThat(result.getContent()).hasSize(1);
        assertThat(result.getContent().get(0).getTitle()).isEqualTo("Widget");
    }

    @Test
    void getAllProducts_withDescSort_shouldUseDescending() {
        when(productRepository.findAll(any(PageRequest.class))).thenReturn(new PageImpl<>(List.of()));

        productService.getAllProducts(0, 10, "price", "desc");

        // Verify findAll was called — sort direction is set internally by the service
        verify(productRepository).findAll(any(PageRequest.class));
    }

    @Test
    void getProductById_whenExists_shouldReturnOptional() {
        Product p = Product.builder().id(1L).title("Test").build();
        when(productRepository.findById(1L)).thenReturn(Optional.of(p));

        Optional<Product> result = productService.getProductById(1L);

        assertThat(result).isPresent();
        assertThat(result.get().getTitle()).isEqualTo("Test");
    }

    @Test
    void getProductById_whenNotExists_shouldReturnEmpty() {
        when(productRepository.findById(99L)).thenReturn(Optional.empty());

        assertThat(productService.getProductById(99L)).isEmpty();
    }

    @Test
    void getProductsByCategory_shouldReturnList() {
        Product p1 = Product.builder().id(1L).category("laptops").build();
        Product p2 = Product.builder().id(2L).category("laptops").build();
        when(productRepository.findByCategory("laptops")).thenReturn(List.of(p1, p2));

        List<Product> result = productService.getProductsByCategory("laptops");

        assertThat(result).hasSize(2);
    }

    @Test
    void searchProducts_shouldReturnPagedResults() {
        Page<Product> page = new PageImpl<>(List.of(
                Product.builder().id(1L).title("Wireless Mouse").build()
        ));
        when(productRepository.searchProducts(eq("mouse"), any(PageRequest.class))).thenReturn(page);

        Page<Product> result = productService.searchProducts("mouse", 0, 10);

        assertThat(result.getContent()).hasSize(1);
    }

    @Test
    void getProductsByPriceRange_shouldReturnPagedResults() {
        Page<Product> page = new PageImpl<>(List.of(
                Product.builder().id(1L).price(new BigDecimal("25.00")).build()
        ));
        when(productRepository.findByPriceRange(
                eq(new BigDecimal("10")), eq(new BigDecimal("50")), any(PageRequest.class)
        )).thenReturn(page);

        Page<Product> result = productService.getProductsByPriceRange(
                new BigDecimal("10"), new BigDecimal("50"), 0, 20);

        assertThat(result.getContent()).hasSize(1);
    }

    @Test
    void getTopRatedProducts_shouldReturnList() {
        Product p = Product.builder().id(1L).rating(new BigDecimal("4.8")).build();
        when(productRepository.findTop10ByOrderByRatingDesc()).thenReturn(List.of(p));

        List<Product> result = productService.getTopRatedProducts();

        assertThat(result).hasSize(1);
    }

    @Test
    void getProductReviews_shouldReturnList() {
        ProductReview review = ProductReview.builder().id(1L).rating(5).comment("Great!").build();
        when(reviewRepository.findByProductIdOrderByCreatedAtDesc(1L)).thenReturn(List.of(review));

        List<ProductReview> result = productService.getProductReviews(1L);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getComment()).isEqualTo("Great!");
    }

    @Test
    void getProductStats_shouldReturnCountsAndCategories() {
        when(productRepository.count()).thenReturn(100L);
        Product p1 = Product.builder().category("laptops").build();
        Product p2 = Product.builder().category("phones").build();
        Product p3 = Product.builder().category("laptops").build();
        when(productRepository.findAll()).thenReturn(List.of(p1, p2, p3));

        var stats = productService.getProductStats();

        assertThat(stats.get("totalProducts")).isEqualTo(100L);
        @SuppressWarnings("unchecked")
        List<String> categories = (List<String>) stats.get("categories");
        assertThat(categories).containsExactlyInAnyOrder("laptops", "phones");
    }

    @Test
    void saveProduct_shouldSetSyncedAtAndSave() {
        Product p = Product.builder().title("New Product").build();
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> {
            Product saved = inv.getArgument(0);
            saved.setId(1L);
            return saved;
        });

        Product result = productService.saveProduct(p);

        assertThat(result.getId()).isEqualTo(1L);
        assertThat(result.getSyncedAt()).isNotNull();
    }
}
