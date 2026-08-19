package com.expenseanalyzer.transaction.dto;

import com.expenseanalyzer.transaction.TransactionType;
import java.math.BigDecimal;
import java.time.LocalDate;

public record CsvPreviewRow(int rowNumber, LocalDate date, String description, String category,
                            TransactionType type, BigDecimal amount, boolean valid, String error) {}
