package com.shophub.product.service;

import com.shophub.product.entity.Product;
import com.shophub.product.entity.ProductReview;
import com.shophub.product.repository.ProductRepository;
import com.shophub.product.repository.ProductReviewRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class ProductService {

    private final ProductRepository productRepository;
    private final ProductReviewRepository reviewRepository;

    public Page<Product> getAllProducts(int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc") ?
            Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        return productRepository.findAll(PageRequest.of(page, size, sort));
    }

    public Optional<Product> getProductById(Long id) {
        return productRepository.findById(id);
    }

    public Optional<Product> getProductByExternalId(Integer externalId) {
        return productRepository.findByExternalId(externalId);
    }

    public List<Product> getProductsByCategory(String category) {
        return productRepository.findByCategory(category);
    }

    public Page<Product> searchProducts(String query, int page, int size) {
        return productRepository.searchProducts(query, PageRequest.of(page, size));
    }

    public Page<Product> getProductsByPriceRange(BigDecimal min, BigDecimal max, int page, int size) {
        return productRepository.findByPriceRange(min, max, PageRequest.of(page, size));
    }

    public List<Product> getTopRatedProducts() {
        return productRepository.findTop10ByOrderByRatingDesc();
    }

    public List<Product> findSimilarProducts(String queryVector, int limit) {
        List<Object[]> results = productRepository.findSimilarByEmbedding(queryVector, limit);
        return results.stream()
            .map(row -> {
                Long id = ((Number) row[0]).longValue();
                return productRepository.findById(id).orElse(null);
            })
            .filter(p -> p != null)
            .toList();
    }

    public Product saveProduct(Product product) {
        product.setSyncedAt(java.time.LocalDateTime.now());
        return productRepository.save(product);
    }

    public List<ProductReview> getProductReviews(Long productId) {
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(productId);
    }

    public Map<String, Object> getProductStats() {
        return Map.of(
            "totalProducts", productRepository.count(),
            "categories", productRepository.findAll().stream()
                .map(Product::getCategory)
                .distinct()
                .toList()
        );
    }
}
