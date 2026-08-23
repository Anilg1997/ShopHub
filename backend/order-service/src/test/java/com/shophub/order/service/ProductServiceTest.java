package com.shophub.order.service;

import com.shophub.order.dto.CreateProductRequest;
import com.shophub.order.dto.OrderResponse;
import com.shophub.order.entity.Product;
import com.shophub.order.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    private ProductService productService;

    @BeforeEach
    void setUp() {
        productService = new ProductService(productRepository);
    }

    @Test
    void createProduct_shouldReturnDto() {
        CreateProductRequest request = new CreateProductRequest();
        request.setSku("SKU-001");
        request.setName("Test Product");
        request.setPrice(new BigDecimal("29.99"));

        Product product = Product.builder()
                .id(1L)
                .sku("SKU-001")
                .name("Test Product")
                .price(new BigDecimal("29.99"))
                .active(true)
                .build();

        when(productRepository.save(any(Product.class))).thenReturn(product);

        OrderResponse.ProductDto result = productService.createProduct(request);

        assertThat(result.getSku()).isEqualTo("SKU-001");
        assertThat(result.getName()).isEqualTo("Test Product");
    }

    @Test
    void listProducts_shouldReturnList() {
        Product product = Product.builder()
                .id(1L)
                .sku("SKU-001")
                .name("Product 1")
                .price(new BigDecimal("10.00"))
                .active(true)
                .build();

        when(productRepository.findByActiveTrue()).thenReturn(List.of(product));

        List<OrderResponse.ProductDto> result = productService.listProducts();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getSku()).isEqualTo("SKU-001");
    }
}
