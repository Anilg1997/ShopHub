package com.shophub.order.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.shophub.order.dto.CreateCustomerRequest;
import com.shophub.order.dto.OrderResponse;
import com.shophub.order.service.CustomerService;
import org.apache.kafka.clients.admin.NewTopic;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;
import org.springframework.boot.autoconfigure.security.servlet.SecurityFilterAutoConfiguration;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(value = CustomerController.class,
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
class CustomerControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private CustomerService customerService;

    @MockBean(name = "orderEventsTopic")
    private NewTopic orderEventsTopic;

    @MockBean(name = "activityLogTopic")
    private NewTopic activityLogTopic;

    @Test
    void createCustomer_shouldReturn201() throws Exception {
        CreateCustomerRequest request = new CreateCustomerRequest();
        request.setName("Test Customer");
        request.setEmail("test@example.com");

        OrderResponse.CustomerDto dto = OrderResponse.CustomerDto.builder()
                .id(1L)
                .customerNumber("CUST-12345")
                .name("Test Customer")
                .email("test@example.com")
                .build();

        when(customerService.createCustomer(any())).thenReturn(dto);

        mockMvc.perform(post("/api/v1/customers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.customerNumber").value("CUST-12345"));
    }

    @Test
    void listCustomers_shouldReturn200() throws Exception {
        when(customerService.listCustomers()).thenReturn(List.of(
                OrderResponse.CustomerDto.builder().id(1L).name("Customer 1").build()
        ));

        mockMvc.perform(get("/api/v1/customers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Customer 1"));
    }
}
