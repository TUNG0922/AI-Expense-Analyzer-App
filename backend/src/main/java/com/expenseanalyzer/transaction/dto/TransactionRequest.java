package com.expenseanalyzer.transaction.dto;

import com.expenseanalyzer.transaction.TransactionType;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public record TransactionRequest(
        @NotNull TransactionType type,
        @NotNull @DecimalMin(value = "0.01") @Digits(integer = 12, fraction = 2) BigDecimal amount,
        @NotBlank @Size(max = 60) String category,
        @NotBlank @Size(max = 160) String description,
        @NotNull LocalDate date) {}
