package com.shophub.billing.repository;

import com.shophub.billing.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {

    Optional<Invoice> findByInvoiceNumber(String invoiceNumber);

    List<Invoice> findByOrderId(Long orderId);

    List<Invoice> findByUserId(Long userId);

    List<Invoice> findByStatus(String status);
}
