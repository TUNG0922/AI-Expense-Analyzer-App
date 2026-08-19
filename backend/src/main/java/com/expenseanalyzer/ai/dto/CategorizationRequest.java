package com.expenseanalyzer.ai.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CategorizationRequest(@NotBlank @Size(max=160) String description) {}
