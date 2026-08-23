package com.shophub.order.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.shophub.order.dto.OrderResponse;
import com.shophub.order.service.OrderService;
import org.apache.kafka.clients.admin.NewTopic;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.autoconfigure.security.servlet.SecurityFilterAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.data.domain.PageImpl;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(value = OrderController.class,
            excludeAutoConfiguration = {
                SecurityAutoConfiguration.class,
                SecurityFilterAutoConfiguration.class
            })
@AutoConfigureMockMvc(addFilters = false)
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:h2:mem:testdb;DB_CLOSE_DELAY=-1",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.jpa.hibernate.ddl-auto=create-drop",
    "spring.kafka.bootstrap-servers=localhost:1"
})
class OrderControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private OrderService orderService;

    @MockBean(name = "orderEventsTopic")
    private NewTopic orderEventsTopic;

    @MockBean(name = "activityLogTopic")
    private NewTopic activityLogTopic;

    @Test
    void getOrder_shouldReturnOrder() throws Exception {
        OrderResponse response = OrderResponse.builder()
                .id(1L)
                .orderNumber("ORD-20260823-TEST")
                .status("PENDING")
                .totalAmount(new BigDecimal("100.00"))
                .taxAmount(new BigDecimal("8.00"))
                .createdAt(LocalDateTime.now())
                .build();

        when(orderService.getOrder("ORD-20260823-TEST")).thenReturn(response);

        mockMvc.perform(get("/api/v1/orders/ORD-20260823-TEST"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderNumber").value("ORD-20260823-TEST"));
    }

    @Test
    void listOrders_shouldReturnPage() throws Exception {
        OrderResponse response = OrderResponse.builder()
                .id(1L)
                .orderNumber("ORD-001")
                .status("PENDING")
                .build();

        when(orderService.listOrders(0, 20, null))
                .thenReturn(new PageImpl<>(List.of(response)));

        mockMvc.perform(get("/api/v1/orders"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].orderNumber").value("ORD-001"));
    }
}
