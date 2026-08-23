package com.shophub.billing.controller;

import com.shophub.billing.entity.Invoice;
import com.shophub.billing.service.BillingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/billing")
@RequiredArgsConstructor
public class BillingController {

    private final BillingService billingService;

    @PostMapping("/invoices")
    public ResponseEntity<Invoice> createInvoice(@RequestBody Map<String, Object> request) {
        Long orderId = Long.valueOf(request.get("orderId").toString());
        Long userId = Long.valueOf(request.get("userId").toString());
        BigDecimal amount = new BigDecimal(request.get("amount").toString());
        BigDecimal tax = request.containsKey("tax") ?
            new BigDecimal(request.get("tax").toString()) : BigDecimal.ZERO;

        return ResponseEntity.ok(billingService.createInvoice(orderId, userId, amount, tax));
    }

    @GetMapping("/invoices/{id}")
    public ResponseEntity<Invoice> getInvoice(@PathVariable Long id) {
        return billingService.getInvoiceById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/invoices/number/{invoiceNumber}")
    public ResponseEntity<Invoice> getInvoiceByNumber(@PathVariable String invoiceNumber) {
        return billingService.getInvoiceByNumber(invoiceNumber)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/invoices/order/{orderId}")
    public ResponseEntity<List<Invoice>> getInvoicesByOrder(@PathVariable Long orderId) {
        return ResponseEntity.ok(billingService.getInvoicesByOrderId(orderId));
    }

    @GetMapping("/invoices/user/{userId}")
    public ResponseEntity<List<Invoice>> getInvoicesByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(billingService.getInvoicesByUserId(userId));
    }

    @PostMapping("/invoices/{invoiceNumber}/pay")
    public ResponseEntity<Invoice> processPayment(
            @PathVariable String invoiceNumber,
            @RequestBody Map<String, String> request) {
        String paymentMethod = request.getOrDefault("paymentMethod", "credit_card");
        return ResponseEntity.ok(billingService.processPayment(invoiceNumber, paymentMethod));
    }

    @PostMapping("/invoices/{invoiceNumber}/retry")
    public ResponseEntity<Invoice> retryPayment(@PathVariable String invoiceNumber) {
        return ResponseEntity.ok(billingService.retryPayment(invoiceNumber));
    }
}
