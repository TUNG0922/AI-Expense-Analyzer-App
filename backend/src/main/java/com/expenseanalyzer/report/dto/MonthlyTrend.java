package com.expenseanalyzer.report.dto;

import java.math.BigDecimal;

public record MonthlyTrend(String month, BigDecimal income, BigDecimal expenses, BigDecimal balance) {}
