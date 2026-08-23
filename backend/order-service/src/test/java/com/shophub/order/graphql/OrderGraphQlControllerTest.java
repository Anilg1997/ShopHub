package com.shophub.order.graphql;

import com.shophub.order.dto.OrderResponse;
import com.shophub.order.service.OrderService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration;
import org.springframework.boot.autoconfigure.orm.jpa.HibernateJpaAutoConfiguration;
import org.springframework.boot.autoconfigure.data.jpa.JpaRepositoriesAutoConfiguration;
import org.springframework.boot.autoconfigure.kafka.KafkaAutoConfiguration;
import org.springframework.boot.test.autoconfigure.graphql.GraphQlTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.graphql.test.tester.GraphQlTester;

import java.time.LocalDateTime;

import static org.mockito.Mockito.when;

@GraphQlTest(value = OrderGraphQlController.class,
              excludeAutoConfiguration = {
                KafkaAutoConfiguration.class,
                DataSourceAutoConfiguration.class,
                HibernateJpaAutoConfiguration.class,
                JpaRepositoriesAutoConfiguration.class
              })
class OrderGraphQlControllerTest {

    @Autowired
    private GraphQlTester tester;

    @MockBean
    private OrderService orderService;

    @Test
    void order_shouldReturnOrder() {
        when(orderService.getOrder("ORD-001")).thenReturn(
                OrderResponse.builder()
                        .id(1L)
                        .orderNumber("ORD-001")
                        .status("PENDING")
                        .createdAt(LocalDateTime.now())
                        .build()
        );

        tester.document("{ order(orderNumber: \"ORD-001\") { id orderNumber status } }")
                .execute()
                .path("order.orderNumber")
                .entity(String.class)
                .isEqualTo("ORD-001");
    }
}
