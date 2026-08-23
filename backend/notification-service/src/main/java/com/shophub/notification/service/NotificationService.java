package com.shophub.notification.service;

import com.shophub.notification.entity.Notification;
import com.shophub.notification.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final WebClient.Builder webClientBuilder;

    @Value("${n8n.webhook.url:}")
    private String n8nWebhookUrl;

    @KafkaListener(topics = "order.created", groupId = "notification-service")
    public void handleOrderCreated(String message) {
        log.info("Received order.created event: {}", message);
        createNotification("ORDER_CREATED", "Order Created",
            "Your order has been placed successfully", null, "ORDER");
    }

    @KafkaListener(topics = "order.payment-failed", groupId = "notification-service")
    public void handlePaymentFailed(String message) {
        log.info("Received order.payment-failed event: {}", message);
        createNotification("PAYMENT_FAILED", "Payment Failed",
            "Payment for your order has failed. We are retrying automatically.",
            null, "ORDER");
    }

    @KafkaListener(topics = "order.delivery-delayed", groupId = "notification-service")
    public void handleDeliveryDelayed(String message) {
        log.info("Received order.delivery-delayed event: {}", message);
        createNotification("DELIVERY_DELAYED", "Delivery Delayed",
            "Your order delivery has been delayed. A compensation code has been generated.",
            null, "ORDER");
    }

    @KafkaListener(topics = "order.stock-out", groupId = "notification-service")
    public void handleStockOut(String message) {
        log.info("Received order.stock-out event: {}", message);
        createNotification("STOCK_OUT", "Item Out of Stock",
            "An item in your order is out of stock. We are finding alternatives.",
            null, "ORDER");
    }

    @KafkaListener(topics = "agent.events", groupId = "notification-service")
    public void handleAgentEvent(String message) {
        log.info("Received agent.events: {}", message);
        createNotification("AGENT_ACTION", "AI Agent Action",
            message, null, "AGENT");
    }

    public Notification createNotification(String type, String title, String message,
                                           String orderNumber, String category) {
        Notification notification = Notification.builder()
            .type(type)
            .title(title)
            .message(message)
            .orderNumber(orderNumber)
            .build();

        Notification saved = notificationRepository.save(notification);
        log.info("Created notification: {} - {}", type, title);

        // Forward to n8n webhook if configured
        if (n8nWebhookUrl != null && !n8nWebhookUrl.isEmpty()) {
            try {
                webClientBuilder.build().post()
                    .uri(n8nWebhookUrl)
                    .bodyValue(Map.of(
                        "type", type,
                        "title", title,
                        "message", message,
                        "orderNumber", orderNumber
                    ))
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();
            } catch (Exception e) {
                log.warn("Failed to send webhook to n8n: {}", e.getMessage());
            }
        }

        return saved;
    }

    public List<Notification> getNotificationsByUserId(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndStatus(userId, "UNREAD");
    }
}
