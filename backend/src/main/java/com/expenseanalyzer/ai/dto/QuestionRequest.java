package com.expenseanalyzer.ai.dto;

import jakarta.validation.constraints.NotNull;

public record QuestionRequest(@NotNull ExpenseQuestion question) {}
