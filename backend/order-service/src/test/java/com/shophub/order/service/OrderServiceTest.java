package com.shophub.order.service;

import com.shophub.order.dto.OrderResponse;
import com.shophub.order.dto.UpdateOrderStatusRequest;
import com.shophub.order.entity.Order;
import com.shophub.order.events.OrderEventPublisher;
import com.shophub.order.repository.OrderRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private CustomerService customerService;

    @Mock
    private ProductService productService;

    @Mock
    private OrderEventPublisher eventPublisher;

    private OrderService orderService;

    @BeforeEach
    void setUp() {
        orderService = new OrderService(orderRepository, customerService, productService, eventPublisher);
    }

    @Test
    void getOrder_withValidOrderNumber_shouldReturnOrder() {
        Order order = Order.builder()
                .id(1L)
                .orderNumber("ORD-001")
                .status("PENDING")
                .build();

        when(orderRepository.findByOrderNumber("ORD-001")).thenReturn(Optional.of(order));

        OrderResponse response = orderService.getOrder("ORD-001");

        assertThat(response.getOrderNumber()).isEqualTo("ORD-001");
    }

    @Test
    void getOrder_withInvalidOrderNumber_shouldThrow() {
        when(orderRepository.findByOrderNumber("INVALID")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> orderService.getOrder("INVALID"))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Order not found");
    }

    @Test
    void updateOrderStatus_withValidTransition_shouldSucceed() {
        Order order = Order.builder()
                .id(1L)
                .orderNumber("ORD-001")
                .status("PENDING")
                .build();

        when(orderRepository.findByOrderNumber("ORD-001")).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenReturn(order);

        UpdateOrderStatusRequest request = new UpdateOrderStatusRequest();
        request.setStatus("CONFIRMED");

        OrderResponse response = orderService.updateOrderStatus("ORD-001", request);

        assertThat(response.getStatus()).isEqualTo("CONFIRMED");
        verify(eventPublisher).publishOrderStatusChanged("ORD-001", "PENDING", "CONFIRMED");
    }
}
