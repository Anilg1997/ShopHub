package com.shophub.billing.service;

import com.shophub.billing.entity.Invoice;
import com.shophub.billing.repository.InvoiceRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class BillingService {

    private final InvoiceRepository invoiceRepository;
    private final KafkaTemplate<String, String> kafkaTemplate;

    public Invoice createInvoice(Long orderId, Long userId, BigDecimal amount, BigDecimal tax) {
        String invoiceNumber = "INV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Invoice invoice = Invoice.builder()
            .invoiceNumber(invoiceNumber)
            .orderId(orderId)
            .userId(userId)
            .amount(amount)
            .tax(tax != null ? tax : BigDecimal.ZERO)
            .total(amount.add(tax != null ? tax : BigDecimal.ZERO))
            .status("PENDING")
            .dueDate(LocalDate.now().plusDays(30))
            .build();

        Invoice saved = invoiceRepository.save(invoice);
        log.info("Created invoice {} for order {}", invoiceNumber, orderId);
        return saved;
    }

    public Optional<Invoice> getInvoiceById(Long id) {
        return invoiceRepository.findById(id);
    }

    public Optional<Invoice> getInvoiceByNumber(String invoiceNumber) {
        return invoiceRepository.findByInvoiceNumber(invoiceNumber);
    }

    public List<Invoice> getInvoicesByOrderId(Long orderId) {
        return invoiceRepository.findByOrderId(orderId);
    }

    public List<Invoice> getInvoicesByUserId(Long userId) {
        return invoiceRepository.findByUserId(userId);
    }

    public Invoice processPayment(String invoiceNumber, String paymentMethod) {
        Invoice invoice = invoiceRepository.findByInvoiceNumber(invoiceNumber)
            .orElseThrow(() -> new RuntimeException("Invoice not found: " + invoiceNumber));

        invoice.setStatus("PAID");
        invoice.setPaymentMethod(paymentMethod);
        invoice.setPaidAt(LocalDateTime.now());

        Invoice saved = invoiceRepository.save(invoice);
        log.info("Payment processed for invoice {} via {}", invoiceNumber, paymentMethod);

        // Publish payment event
        kafkaTemplate.send("order.payment-completed",
            "Payment completed for invoice " + invoiceNumber + ", order " + invoice.getOrderId());

        return saved;
    }

    public Invoice retryPayment(String invoiceNumber) {
        Invoice invoice = invoiceRepository.findByInvoiceNumber(invoiceNumber)
            .orElseThrow(() -> new RuntimeException("Invoice not found: " + invoiceNumber));

        log.info("Retrying payment for invoice {}", invoiceNumber);
        // Demo gateway adapter: replace this with a payment-provider call in production.
        invoice.setStatus("PAID");
        invoice.setPaidAt(LocalDateTime.now());

        Invoice saved = invoiceRepository.save(invoice);

        kafkaTemplate.send("order.payment-retry-success",
            "Payment retry succeeded for invoice " + invoiceNumber);

        return saved;
    }
}
