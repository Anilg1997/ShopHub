package com.shophub.notification.service;

import com.shophub.notification.entity.Notification;
import com.shophub.notification.repository.NotificationRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {

    @Mock
    private NotificationRepository notificationRepository;

    @Mock
    private WebClient.Builder webClientBuilder;

    private NotificationService notificationService;

    @BeforeEach
    void setUp() {
        notificationService = new NotificationService(notificationRepository, webClientBuilder);
        ReflectionTestUtils.setField(notificationService, "n8nWebhookUrl", "");
    }

    @Test
    void createNotification_shouldSaveAndReturnNotification() {
        when(notificationRepository.save(any(Notification.class))).thenAnswer(inv -> {
            Notification n = inv.getArgument(0);
            n.setId(1L);
            return n;
        });

        Notification result = notificationService.createNotification(
                "ORDER_CREATED", "Order Placed", "Your order is confirmed", "ORD-001", "ORDER");

        assertThat(result.getType()).isEqualTo("ORDER_CREATED");
        assertThat(result.getTitle()).isEqualTo("Order Placed");
        assertThat(result.getMessage()).isEqualTo("Your order is confirmed");
        assertThat(result.getOrderNumber()).isEqualTo("ORD-001");
        verify(notificationRepository).save(any(Notification.class));
    }

    @Test
    void getNotificationsByUserId_shouldReturnList() {
        Notification n1 = Notification.builder().id(1L).userId(10L).type("ORDER_CREATED").build();
        Notification n2 = Notification.builder().id(2L).userId(10L).type("PAYMENT_FAILED").build();
        when(notificationRepository.findByUserIdOrderByCreatedAtDesc(10L)).thenReturn(List.of(n1, n2));

        List<Notification> result = notificationService.getNotificationsByUserId(10L);

        assertThat(result).hasSize(2);
    }

    @Test
    void getUnreadCount_shouldReturnCount() {
        when(notificationRepository.countByUserIdAndStatus(10L, "UNREAD")).thenReturn(5L);

        long count = notificationService.getUnreadCount(10L);

        assertThat(count).isEqualTo(5);
    }

    @Test
    void handleOrderCreated_shouldCreateNotification() {
        when(notificationRepository.save(any(Notification.class))).thenAnswer(inv -> inv.getArgument(0));

        notificationService.handleOrderCreated("order event payload");

        verify(notificationRepository).save(any(Notification.class));
    }

    @Test
    void handlePaymentFailed_shouldCreateNotification() {
        when(notificationRepository.save(any(Notification.class))).thenAnswer(inv -> inv.getArgument(0));

        notificationService.handlePaymentFailed("payment failed event");

        verify(notificationRepository).save(argThat(n ->
                n.getType().equals("PAYMENT_FAILED") && n.getTitle().equals("Payment Failed")
        ));
    }

    @Test
    void handleDeliveryDelayed_shouldCreateNotification() {
        when(notificationRepository.save(any(Notification.class))).thenAnswer(inv -> inv.getArgument(0));

        notificationService.handleDeliveryDelayed("delay event");

        verify(notificationRepository).save(argThat(n ->
                n.getType().equals("DELIVERY_DELAYED")
        ));
    }

    @Test
    void handleStockOut_shouldCreateNotification() {
        when(notificationRepository.save(any(Notification.class))).thenAnswer(inv -> inv.getArgument(0));

        notificationService.handleStockOut("stock out event");

        verify(notificationRepository).save(argThat(n ->
                n.getType().equals("STOCK_OUT")
        ));
    }

    @Test
    void handleAgentEvent_shouldCreateNotification() {
        when(notificationRepository.save(any(Notification.class))).thenAnswer(inv -> inv.getArgument(0));

        notificationService.handleAgentEvent("agent did something");

        verify(notificationRepository).save(argThat(n ->
                n.getType().equals("AGENT_ACTION") && n.getTitle().equals("AI Agent Action")
        ));
    }
}
