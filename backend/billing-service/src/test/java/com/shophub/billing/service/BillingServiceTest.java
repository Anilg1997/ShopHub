package com.shophub.billing.service;

import com.shophub.billing.entity.Invoice;
import com.shophub.billing.repository.InvoiceRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * Unit tests for BillingService.
 *
 * Note: KafkaTemplate is not mocked here because Mockito's inline mock maker
 * is incompatible with KafkaTemplate on Java 24+. Kafka publish behaviour is
 * covered by integration tests.
 */
@ExtendWith(MockitoExtension.class)
class BillingServiceTest {

    @Mock
    private InvoiceRepository invoiceRepository;

    private BillingService billingService;

    @BeforeEach
    void setUp() {
        // Pass null for kafkaTemplate — tests that don't touch Kafka will pass fine
        billingService = new BillingService(invoiceRepository, null);
    }

    @Test
    void createInvoice_shouldGenerateInvoiceNumberAndSave() {
        when(invoiceRepository.save(any(Invoice.class))).thenAnswer(inv -> inv.getArgument(0));

        Invoice result = billingService.createInvoice(1L, 10L,
                new BigDecimal("99.99"), new BigDecimal("8.00"));

        assertThat(result.getInvoiceNumber()).startsWith("INV-");
        assertThat(result.getOrderId()).isEqualTo(1L);
        assertThat(result.getUserId()).isEqualTo(10L);
        assertThat(result.getAmount()).isEqualByComparingTo(new BigDecimal("99.99"));
        assertThat(result.getTax()).isEqualByComparingTo(new BigDecimal("8.00"));
        assertThat(result.getTotal()).isEqualByComparingTo(new BigDecimal("107.99"));
        assertThat(result.getStatus()).isEqualTo("PENDING");
        assertThat(result.getDueDate()).isEqualTo(LocalDate.now().plusDays(30));
        verify(invoiceRepository).save(any(Invoice.class));
    }

    @Test
    void createInvoice_withNullTax_shouldDefaultToZero() {
        when(invoiceRepository.save(any(Invoice.class))).thenAnswer(inv -> inv.getArgument(0));

        Invoice result = billingService.createInvoice(1L, 10L,
                new BigDecimal("50.00"), null);

        assertThat(result.getTax()).isEqualByComparingTo(BigDecimal.ZERO);
        assertThat(result.getTotal()).isEqualByComparingTo(new BigDecimal("50.00"));
    }

    @Test
    void getInvoiceById_whenExists_shouldReturnOptional() {
        Invoice invoice = Invoice.builder().id(1L).invoiceNumber("INV-123").build();
        when(invoiceRepository.findById(1L)).thenReturn(Optional.of(invoice));

        Optional<Invoice> result = billingService.getInvoiceById(1L);

        assertThat(result).isPresent();
        assertThat(result.get().getInvoiceNumber()).isEqualTo("INV-123");
    }

    @Test
    void getInvoiceById_whenNotExists_shouldReturnEmpty() {
        when(invoiceRepository.findById(99L)).thenReturn(Optional.empty());

        assertThat(billingService.getInvoiceById(99L)).isEmpty();
    }

    @Test
    void getInvoiceByNumber_whenExists_shouldReturnOptional() {
        Invoice invoice = Invoice.builder().id(1L).invoiceNumber("INV-ABC").build();
        when(invoiceRepository.findByInvoiceNumber("INV-ABC")).thenReturn(Optional.of(invoice));

        Optional<Invoice> result = billingService.getInvoiceByNumber("INV-ABC");

        assertThat(result).isPresent();
    }

    @Test
    void getInvoicesByOrderId_shouldReturnList() {
        Invoice inv1 = Invoice.builder().orderId(1L).build();
        Invoice inv2 = Invoice.builder().orderId(1L).build();
        when(invoiceRepository.findByOrderId(1L)).thenReturn(List.of(inv1, inv2));

        List<Invoice> result = billingService.getInvoicesByOrderId(1L);

        assertThat(result).hasSize(2);
    }

    @Test
    void getInvoicesByUserId_shouldReturnList() {
        when(invoiceRepository.findByUserId(10L)).thenReturn(List.of(
                Invoice.builder().userId(10L).build()
        ));

        assertThat(billingService.getInvoicesByUserId(10L)).hasSize(1);
    }

    @Test
    void processPayment_whenInvoiceNotFound_shouldThrow() {
        when(invoiceRepository.findByInvoiceNumber("INV-MISSING")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> billingService.processPayment("INV-MISSING", "credit_card"))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Invoice not found");
    }

    @Test
    void retryPayment_whenInvoiceNotFound_shouldThrow() {
        when(invoiceRepository.findByInvoiceNumber("INV-MISSING")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> billingService.retryPayment("INV-MISSING"))
                .isInstanceOf(RuntimeException.class)
                .hasMessageContaining("Invoice not found");
    }
}
