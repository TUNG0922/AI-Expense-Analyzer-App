package com.expenseanalyzer.transaction;

import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Test;

class TransactionCategorizerTest {
    private final TransactionCategorizer categorizer = new TransactionCategorizer();

    @Test void categorizesKnownMerchants() {
        assertEquals("Transport", categorizer.resolve("GRAB *RIDE KL", "Auto-detect"));
        assertEquals("Food", categorizer.resolve("McDonald's Bukit Bintang", "Auto"));
        assertEquals("Bills", categorizer.resolve("TNB PAYMENT", "Other"));
        assertEquals("Entertainment", categorizer.resolve("NETFLIX.COM", ""));
    }

    @Test void preservesExplicitCategoryAndFallsBackToOther() {
        assertEquals("Business", categorizer.resolve("Grab ride for client", "Business"));
        assertEquals("Other", categorizer.resolve("Unknown merchant", "Auto-detect"));
    }
}
