package com.expenseanalyzer.budget.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record BudgetResponse(UUID id, String month, String category, BigDecimal limit, BigDecimal actual,
                             BigDecimal remaining, double percentage, String status) {}
