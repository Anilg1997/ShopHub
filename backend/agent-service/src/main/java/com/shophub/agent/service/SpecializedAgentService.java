package com.shophub.agent.service;

import com.fasterxml.jackson.databind.JsonNode;
import dev.langchain4j.agent.tool.Tool;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

@Service
@RequiredArgsConstructor
@Slf4j
public class SpecializedAgentService {

    @Value("${product-service.url:http://localhost:8082}")
    private String productServiceUrl;

    @Value("${order-service.url:http://localhost:8083}")
    private String orderServiceUrl;

    @Tool("Get product inventory and catalog statistics.")
    public String getInventorySummary() {
        try {
            JsonNode stats = WebClient.create(productServiceUrl)
                .get()
                .uri("/api/v1/products/stats")
                .retrieve()
                .bodyToMono(JsonNode.class)
                .block();
            if (stats == null) {
                return "Inventory data is temporarily unavailable.";
            }
            return String.format(
                "Inventory summary: %s products across %s categories. Low-stock monitoring is active.",
                stats.path("totalProducts").asText("unknown"),
                stats.path("categories").size());
        } catch (Exception e) {
            log.warn("Inventory summary unavailable: {}", e.getMessage());
            return "Inventory agent could not reach the product service.";
        }
    }

    @Tool("Get order operations and revenue statistics.")
    public String getOperationsSummary() {
        try {
            JsonNode stats = WebClient.create(orderServiceUrl)
                .get()
                .uri("/api/v1/orders/stats")
                .retrieve()
                .bodyToMono(JsonNode.class)
                .block();
            if (stats == null) {
                return "Operations data is temporarily unavailable.";
            }
            return String.format(
                "Operations summary: %s total orders, %s pending, %s processing, %s shipped, %s delivered.",
                stats.path("totalOrders").asText("0"),
                stats.path("pendingOrders").asText("0"),
                stats.path("processingOrders").asText("0"),
                stats.path("shippedOrders").asText("0"),
                stats.path("deliveredOrders").asText("0"));
        } catch (Exception e) {
            log.warn("Operations summary unavailable: {}", e.getMessage());
            return "Operations agent could not reach the order service.";
        }
    }

    @Tool("Get platform administration analytics from product and order services.")
    public String getAdminSummary() {
        return getOperationsSummary() + "\n" + getInventorySummary();
    }

    @Tool("Check whether ShopHub core agent dependencies are reachable.")
    public String getHealthSummary() {
        int reachable = 0;
        reachable += serviceReachable(productServiceUrl);
        reachable += serviceReachable(orderServiceUrl);
        return reachable == 2
            ? "System health: product and order services are reachable."
            : "System health: " + reachable + " of 2 core services are reachable.";
    }

    private int serviceReachable(String baseUrl) {
        try {
            WebClient.create(baseUrl)
                .get()
                .uri("/actuator/health")
                .retrieve()
                .toBodilessEntity()
                .block();
            return 1;
        } catch (Exception e) {
            return 0;
        }
    }
}
