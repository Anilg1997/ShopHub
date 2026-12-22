package com.shophub.agent.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Map;

@Service
public class AgentActionPolicy {

    public enum ActionType {
        PAYMENT_RETRY,
        DELIVERY_COMPENSATION,
        REFUND,
        CHECKOUT,
        INVENTORY_CHANGE,
        STOCK_SUBSTITUTION,
        HUMAN_ESCALATION
    }

    @Value("${agent.policy.max-discount-usd:50}")
    private BigDecimal maxDiscountUsd;

    @Value("${agent.policy.autonomous-refunds:true}")
    private boolean autonomousRefunds;

    @Value("${agent.policy.autonomous-purchases:true}")
    private boolean autonomousPurchases;

    @Value("${agent.policy.autonomous-inventory:true}")
    private boolean autonomousInventory;

    public Decision evaluate(ActionType actionType, Map<String, Object> context) {
        return switch (actionType) {
            case PAYMENT_RETRY, STOCK_SUBSTITUTION, HUMAN_ESCALATION ->
                Decision.allowed("Policy permits the low-risk resolution action.");
            case DELIVERY_COMPENSATION -> evaluateCompensation(context);
            case REFUND -> evaluateRefund(context);
            case CHECKOUT -> autonomousPurchases
                ? Decision.allowed("Policy permits autonomous checkout.")
                : Decision.approvalRequired("Purchases require explicit checkout approval.");
            case INVENTORY_CHANGE -> autonomousInventory
                ? Decision.allowed("Policy permits inventory adjustments.")
                : Decision.approvalRequired("Inventory changes require an administrator.");
        };
    }

    private Decision evaluateCompensation(Map<String, Object> context) {
        BigDecimal amount = toDecimal(context.get("amount"));
        if (amount.compareTo(maxDiscountUsd) > 0) {
            return Decision.approvalRequired(
                "Compensation exceeds the configured $%s limit.".formatted(maxDiscountUsd));
        }
        return Decision.allowed("Compensation is within the autonomous limit.");
    }

    private Decision evaluateRefund(Map<String, Object> context) {
        if (!autonomousRefunds) {
            return Decision.approvalRequired("Refunds require an administrator.");
        }
        BigDecimal amount = toDecimal(context.get("amount"));
        if (amount.compareTo(maxDiscountUsd) > 0) {
            return Decision.approvalRequired(
                "Refund exceeds the configured $%s limit.".formatted(maxDiscountUsd));
        }
        return Decision.allowed("Refund is within the autonomous limit.");
    }

    private BigDecimal toDecimal(Object value) {
        if (value == null) {
            return BigDecimal.ZERO;
        }
        if (value instanceof BigDecimal decimal) {
            return decimal;
        }
        return new BigDecimal(value.toString());
    }

    public record Decision(boolean allowed, boolean approvalRequired, String reason) {
        public static Decision allowed(String reason) {
            return new Decision(true, false, reason);
        }

        public static Decision approvalRequired(String reason) {
            return new Decision(false, true, reason);
        }
    }
}
