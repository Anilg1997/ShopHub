package com.shophub.product.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shophub.product.entity.Product;
import com.shophub.product.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class DummyJsonSyncService {

    private final ProductRepository productRepository;
    private final WebClient.Builder webClientBuilder;
    private final ObjectMapper objectMapper;
    private final KafkaTemplate<String, String> kafkaTemplate;

    @Value("${dummyjson.api.url:https://dummyjson.com}")
    private String dummyJsonBaseUrl;

    @Scheduled(fixedRate = 21600000) // Every 6 hours
    public void syncProducts() {
        log.info("Starting DummyJSON product sync...");
        try {
            WebClient webClient = webClientBuilder.baseUrl(dummyJsonBaseUrl).build();
            String response = webClient.get()
                .uri("/products?limit=194")
                .retrieve()
                .bodyToMono(String.class)
                .block();

            JsonNode root = objectMapper.readTree(response);
            JsonNode products = root.get("products");

            if (products != null && products.isArray()) {
                int synced = 0;
                for (JsonNode productNode : products) {
                    try {
                        syncSingleProduct(productNode);
                        synced++;
                    } catch (Exception e) {
                        log.error("Failed to sync product: {}", e.getMessage());
                    }
                }
                log.info("Synced {} products from DummyJSON", synced);

                // Publish sync event
                kafkaTemplate.send("product.sync", "Product sync completed: " + synced + " products");
            }
        } catch (Exception e) {
            log.error("Failed to sync products from DummyJSON: {}", e.getMessage());
        }
    }

    private void syncSingleProduct(JsonNode productNode) {
        Integer externalId = productNode.get("id").asInt();
        
        Product product = productRepository.findByExternalId(externalId)
            .orElse(new Product());

        product.setExternalId(externalId);
        product.setTitle(productNode.get("title").asText());
        product.setDescription(productNode.has("description") ? productNode.get("description").asText() : "");
        product.setCategory(productNode.get("category").asText());
        product.setPrice(BigDecimal.valueOf(productNode.get("price").asDouble()));
        
        if (productNode.has("discountPercentage")) {
            product.setDiscountPercentage(BigDecimal.valueOf(productNode.get("discountPercentage").asDouble()));
        }
        if (productNode.has("rating")) {
            product.setRating(BigDecimal.valueOf(productNode.get("rating").asDouble()));
        }
        if (productNode.has("stock")) {
            product.setStock(productNode.get("stock").asInt());
        }
        if (productNode.has("brand")) {
            product.setBrand(productNode.get("brand").asText());
        }
        if (productNode.has("sku")) {
            product.setSku(productNode.get("sku").asText());
        }
        if (productNode.has("weight")) {
            product.setWeight(BigDecimal.valueOf(productNode.get("weight").asDouble()));
        }
        if (productNode.has("thumbnail")) {
            product.setThumbnail(productNode.get("thumbnail").asText());
        }
        if (productNode.has("images") && productNode.get("images").isArray()) {
            List<String> images = new ArrayList<>();
            productNode.get("images").forEach(img -> images.add(img.asText()));
            product.setImages(images.toArray(new String[0]));
        }
        if (productNode.has("tags") && productNode.get("tags").isArray()) {
            List<String> tags = new ArrayList<>();
            productNode.get("tags").forEach(tag -> tags.add(tag.asText()));
            product.setTags(tags.toArray(new String[0]));
        }
        if (productNode.has("availabilityStatus")) {
            product.setAvailabilityStatus(productNode.get("availabilityStatus").asText());
        }
        if (productNode.has("shippingInformation")) {
            product.setShippingInfo(productNode.get("shippingInformation").asText());
        }
        if (productNode.has("warrantyInformation")) {
            product.setWarrantyInfo(productNode.get("warrantyInformation").asText());
        }
        if (productNode.has("returnPolicy")) {
            product.setReturnPolicy(productNode.get("returnPolicy").asText());
        }
        if (productNode.has("minimumOrderQuantity")) {
            product.setMinimumOrderQty(productNode.get("minimumOrderQuantity").asInt());
        }

        product.setSyncedAt(LocalDateTime.now());
        productRepository.save(product);
    }
}
