package com.expenseanalyzer.transaction.dto;

import java.util.List;

public record CsvPreviewResponse(String fileName, int totalRows, int validRows, int invalidRows,
                                 List<CsvPreviewRow> rows) {}
