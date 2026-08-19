package com.expenseanalyzer.report.dto;

import java.math.BigDecimal;

public record MonthComparison(BigDecimal current, BigDecimal previous, BigDecimal difference, Double percentageChange) {}
