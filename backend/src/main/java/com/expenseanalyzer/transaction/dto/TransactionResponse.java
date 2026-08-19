package com.expenseanalyzer.transaction.dto;

import com.expenseanalyzer.transaction.Transaction;
import com.expenseanalyzer.transaction.TransactionType;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record TransactionResponse(UUID id, TransactionType type, BigDecimal amount, String category,
                                  String description, LocalDate date, Instant createdAt, Instant updatedAt) {
    public static TransactionResponse from(Transaction value) {
        return new TransactionResponse(value.getId(), value.getType(), value.getAmount(), value.getCategory(),
                value.getDescription(), value.getDate(), value.getCreatedAt(), value.getUpdatedAt());
    }
}
