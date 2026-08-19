package com.expenseanalyzer.ai.dto;

public record CategorizationResponse(String description, String category, double confidence, String method) {}
