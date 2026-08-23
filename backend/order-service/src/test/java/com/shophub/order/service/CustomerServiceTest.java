package com.shophub.order.service;

import com.shophub.order.dto.CreateCustomerRequest;
import com.shophub.order.dto.OrderResponse;
import com.shophub.order.entity.Customer;
import com.shophub.order.repository.CustomerRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CustomerServiceTest {

    @Mock
    private CustomerRepository customerRepository;

    private CustomerService customerService;

    @BeforeEach
    void setUp() {
        customerService = new CustomerService(customerRepository);
    }

    @Test
    void createCustomer_shouldReturnDto() {
        CreateCustomerRequest request = new CreateCustomerRequest();
        request.setName("Test Customer");
        request.setEmail("test@example.com");

        Customer customer = Customer.builder()
                .id(1L)
                .customerNumber("CUST-12345")
                .name("Test Customer")
                .email("test@example.com")
                .build();

        when(customerRepository.save(any(Customer.class))).thenReturn(customer);

        OrderResponse.CustomerDto result = customerService.createCustomer(request);

        assertThat(result.getName()).isEqualTo("Test Customer");
        assertThat(result.getCustomerNumber()).isEqualTo("CUST-12345");
    }

    @Test
    void listCustomers_shouldReturnList() {
        Customer customer = Customer.builder()
                .id(1L)
                .name("Customer 1")
                .build();

        when(customerRepository.findAll()).thenReturn(List.of(customer));

        List<OrderResponse.CustomerDto> result = customerService.listCustomers();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getName()).isEqualTo("Customer 1");
    }
}
