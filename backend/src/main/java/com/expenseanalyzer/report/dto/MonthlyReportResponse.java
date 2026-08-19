package com.expenseanalyzer.report.dto;

import java.math.BigDecimal;
import java.util.List;

public record MonthlyReportResponse(String month, BigDecimal income, BigDecimal expenses, BigDecimal balance,
                                    int transactionCount, MonthComparison incomeComparison,
                                    MonthComparison expenseComparison, List<CategorySummary> categories,
                                    List<MonthlyTrend> trends) {}
