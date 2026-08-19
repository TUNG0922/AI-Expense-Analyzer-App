package com.expenseanalyzer.common;

public class BadRequestException extends RuntimeException {
    public BadRequestException(String message) { super(message); }
}
