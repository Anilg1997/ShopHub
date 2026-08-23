package com.shophub.order.graphql;

import com.shophub.order.dto.OrderResponse;
import com.shophub.order.service.CustomerService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration;
import org.springframework.boot.autoconfigure.orm.jpa.HibernateJpaAutoConfiguration;
import org.springframework.boot.autoconfigure.data.jpa.JpaRepositoriesAutoConfiguration;
import org.springframework.boot.autoconfigure.kafka.KafkaAutoConfiguration;
import org.springframework.boot.test.autoconfigure.graphql.GraphQlTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.graphql.test.tester.GraphQlTester;

import java.util.List;

import static org.mockito.Mockito.when;

@GraphQlTest(value = CustomerGraphQlController.class,
              excludeAutoConfiguration = {
                KafkaAutoConfiguration.class,
                DataSourceAutoConfiguration.class,
                HibernateJpaAutoConfiguration.class,
                JpaRepositoriesAutoConfiguration.class
              })
class CustomerGraphQlControllerTest {

    @Autowired
    private GraphQlTester tester;

    @MockBean
    private CustomerService customerService;

    @Test
    void allCustomers_shouldReturnList() {
        when(customerService.listCustomers()).thenReturn(List.of(
                OrderResponse.CustomerDto.builder().id(1L).name("Test").build()
        ));

        tester.document("{ allCustomers { id name } }")
                .execute()
                .path("allCustomers[0].name")
                .entity(String.class)
                .isEqualTo("Test");
    }
}
