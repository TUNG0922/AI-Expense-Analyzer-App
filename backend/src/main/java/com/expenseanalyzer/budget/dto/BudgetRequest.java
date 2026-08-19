package com.expenseanalyzer.budget.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record BudgetRequest(@NotBlank @Size(max=60) String category,
                            @NotNull @DecimalMin("0.01") @Digits(integer=12, fraction=2) BigDecimal amount) {}
