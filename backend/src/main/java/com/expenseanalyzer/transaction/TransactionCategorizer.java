package com.expenseanalyzer.transaction;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class TransactionCategorizer {
    private final Map<String, List<String>> rules = new LinkedHashMap<>();

    public TransactionCategorizer() {
        rules.put("Transport", List.of("grab", "airasia ride", "mycar", "rapid kl", "touch n go", "tng", "petronas", "shell", "caltex"));
        rules.put("Food", List.of("mcdonald", "mcd ", "kfc", "starbucks", "foodpanda", "grabfood", "restaurant", "cafe", "kopitiam"));
        rules.put("Bills", List.of("tnb", "tenaga nasional", "unifi", "maxis", "celcom", "digi", "water bill", "indah water"));
        rules.put("Entertainment", List.of("netflix", "spotify", "disney+", "disney plus", "hbo", "cinema", "gsc", "tgv"));
        rules.put("Shopping", List.of("shopee", "lazada", "zalora", "uniqlo", "ikea"));
        rules.put("Groceries", List.of("lotus", "tesco", "aeon", "jaya grocer", "village grocer", "99 speedmart"));
        rules.put("Health", List.of("guardian", "watsons", "pharmacy", "clinic", "hospital"));
        rules.put("Salary", List.of("salary", "payroll", "wages"));
    }

    public String resolve(String description, String requestedCategory) {
        if (requestedCategory != null && !requestedCategory.isBlank()
                && !requestedCategory.equalsIgnoreCase("auto")
                && !requestedCategory.equalsIgnoreCase("auto-detect")
                && !requestedCategory.equalsIgnoreCase("other")) {
            return requestedCategory.trim();
        }
        String text = description == null ? "" : description.toLowerCase(Locale.ROOT);
        return rules.entrySet().stream()
                .filter(entry -> entry.getValue().stream().anyMatch(text::contains))
                .map(Map.Entry::getKey)
                .findFirst()
                .orElse(requestedCategory != null && requestedCategory.equalsIgnoreCase("other") ? "Other" : "Other");
    }
}
