package com.expenseanalyzer.transaction;

import com.expenseanalyzer.common.BadRequestException;
import com.expenseanalyzer.transaction.dto.CsvPreviewResponse;
import com.expenseanalyzer.transaction.dto.CsvPreviewRow;
import java.io.*;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class CsvImportService {
    private static final int MAX_ROWS = 500;
    private static final List<DateTimeFormatter> DATE_FORMATS = List.of(
            DateTimeFormatter.ISO_LOCAL_DATE, DateTimeFormatter.ofPattern("d/M/uuuu"),
            DateTimeFormatter.ofPattern("d-M-uuuu"));
    private final TransactionCategorizer categorizer;

    public CsvImportService(TransactionCategorizer categorizer) { this.categorizer = categorizer; }

    public CsvPreviewResponse preview(MultipartFile file) {
        if (file == null || file.isEmpty()) throw new BadRequestException("Choose a non-empty CSV file");
        String name = Optional.ofNullable(file.getOriginalFilename()).orElse("transactions.csv");
        if (!name.toLowerCase(Locale.ROOT).endsWith(".csv")) throw new BadRequestException("Only .csv files are supported");
        try (var reader = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            List<List<String>> records = parse(reader);
            if (records.isEmpty()) throw new BadRequestException("The CSV file is empty");
            Map<String, Integer> headers = headers(records.getFirst());
            require(headers, "date"); require(headers, "description"); require(headers, "amount");
            if (records.size() - 1 > MAX_ROWS) throw new BadRequestException("A maximum of 500 transaction rows can be imported at once");
            List<CsvPreviewRow> rows = new ArrayList<>();
            for (int index = 1; index < records.size(); index++) {
                if (records.get(index).stream().allMatch(String::isBlank)) continue;
                rows.add(toPreview(index + 1, records.get(index), headers));
            }
            if (rows.isEmpty()) throw new BadRequestException("The CSV file has headers but no transaction rows");
            int valid = (int) rows.stream().filter(CsvPreviewRow::valid).count();
            return new CsvPreviewResponse(name, rows.size(), valid, rows.size() - valid, rows);
        } catch (IOException e) { throw new BadRequestException("The CSV file could not be read"); }
    }

    private CsvPreviewRow toPreview(int rowNumber, List<String> row, Map<String, Integer> headers) {
        try {
            String dateText = value(row, headers, "date");
            String description = value(row, headers, "description").trim();
            String category = optional(row, headers, "category", "Auto").trim();
            String amountText = value(row, headers, "amount").trim();
            BigDecimal signed = parseAmount(amountText);
            String typeText = optional(row, headers, "type", "").trim();
            TransactionType type = typeText.isBlank() ? (signed.signum() < 0 ? TransactionType.EXPENSE : TransactionType.INCOME)
                    : TransactionType.valueOf(typeText.toUpperCase(Locale.ROOT));
            BigDecimal amount = signed.abs().setScale(2);
            LocalDate date = parseDate(dateText.trim());
            if (description.isBlank()) throw new IllegalArgumentException("description is required");
            if (description.length() > 160) throw new IllegalArgumentException("description must be 160 characters or fewer");
            category = categorizer.resolve(description, category);
            if (category.length() > 60) throw new IllegalArgumentException("category must be 60 characters or fewer");
            if (amount.signum() <= 0) throw new IllegalArgumentException("amount must be greater than zero");
            return new CsvPreviewRow(rowNumber, date, description, category, type, amount, true, null);
        } catch (RuntimeException e) {
            return new CsvPreviewRow(rowNumber, null, safe(row, headers, "description"), safe(row, headers, "category"), null, null, false, friendly(e));
        }
    }

    private List<List<String>> parse(BufferedReader reader) throws IOException {
        List<List<String>> records = new ArrayList<>(); List<String> row = new ArrayList<>(); StringBuilder field = new StringBuilder();
        boolean quoted = false; int value;
        while ((value = reader.read()) != -1) {
            char c = (char) value;
            if (c == '"') { if (quoted) { reader.mark(1); int next = reader.read(); if (next == '"') field.append('"'); else { quoted = false; if (next != -1) reader.reset(); } } else quoted = true; }
            else if (c == ',' && !quoted) { row.add(field.toString()); field.setLength(0); }
            else if ((c == '\n' || c == '\r') && !quoted) { if (c == '\r') { reader.mark(1); int next = reader.read(); if (next != '\n' && next != -1) reader.reset(); } row.add(field.toString()); field.setLength(0); records.add(row); row = new ArrayList<>(); }
            else field.append(c);
        }
        if (quoted) throw new BadRequestException("The CSV contains an unclosed quoted field");
        if (!row.isEmpty() || !field.isEmpty()) { row.add(field.toString()); records.add(row); }
        return records;
    }
    private Map<String, Integer> headers(List<String> values) { Map<String, Integer> result = new HashMap<>(); for (int i=0;i<values.size();i++) result.put(values.get(i).replace("\uFEFF", "").trim().toLowerCase(Locale.ROOT), i); return result; }
    private void require(Map<String,Integer> headers, String name) { if (!headers.containsKey(name)) throw new BadRequestException("Missing required CSV column: " + name); }
    private String value(List<String> row, Map<String,Integer> headers, String name) { Integer index=headers.get(name); if(index==null || index>=row.size()) throw new IllegalArgumentException(name + " is required"); return row.get(index); }
    private String optional(List<String> row, Map<String,Integer> headers, String name, String fallback) { Integer index=headers.get(name); return index==null || index>=row.size() ? fallback : row.get(index); }
    private String safe(List<String> row, Map<String,Integer> headers, String name) { try{return optional(row,headers,name,"");}catch(Exception ignored){return "";} }
    private BigDecimal parseAmount(String text) { String cleaned=text.replaceAll("(?i)RM", "").replace(",", "").replace(" ", ""); if(cleaned.startsWith("(")&&cleaned.endsWith(")")) cleaned="-"+cleaned.substring(1,cleaned.length()-1); return new BigDecimal(cleaned); }
    private LocalDate parseDate(String text) { for(var formatter:DATE_FORMATS) try{return LocalDate.parse(text,formatter);}catch(DateTimeParseException ignored){} throw new IllegalArgumentException("date must use YYYY-MM-DD or DD/MM/YYYY"); }
    private String friendly(RuntimeException e) { if(e instanceof NumberFormatException) return "amount is not a valid number"; if(e instanceof IllegalArgumentException && e.getMessage()!=null && e.getMessage().startsWith("No enum constant")) return "type must be INCOME or EXPENSE"; return Optional.ofNullable(e.getMessage()).orElse("invalid row"); }
}
