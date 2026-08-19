package com.expenseanalyzer.transaction;

import com.expenseanalyzer.transaction.dto.TransactionRequest;
import com.expenseanalyzer.transaction.dto.TransactionResponse;
import com.expenseanalyzer.transaction.dto.CsvPreviewResponse;
import com.expenseanalyzer.transaction.dto.TransactionImportRequest;
import com.expenseanalyzer.transaction.dto.TransactionImportResponse;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {
    private final TransactionService service;
    private final CsvImportService csvImportService;
    public TransactionController(TransactionService service, CsvImportService csvImportService) { this.service = service; this.csvImportService = csvImportService; }
    @GetMapping
    List<TransactionResponse> list(Authentication auth, @RequestParam(required = false) String search,
            @RequestParam(required = false) TransactionType type, @RequestParam(required = false) String category,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return service.list(userId(auth), search, type, category, from, to);
    }
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    TransactionResponse create(Authentication auth, @Valid @RequestBody TransactionRequest request) { return service.create(userId(auth), request); }
    @PostMapping(value = "/import/preview", consumes = "multipart/form-data")
    CsvPreviewResponse preview(@RequestPart("file") MultipartFile file) { return csvImportService.preview(file); }
    @PostMapping("/import") @ResponseStatus(HttpStatus.CREATED)
    TransactionImportResponse importTransactions(Authentication auth, @Valid @RequestBody TransactionImportRequest request) { return service.importAll(userId(auth), request); }
    @PutMapping("/{id}")
    TransactionResponse update(Authentication auth, @PathVariable UUID id, @Valid @RequestBody TransactionRequest request) { return service.update(userId(auth), id, request); }
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(Authentication auth, @PathVariable UUID id) { service.delete(userId(auth), id); }
    private UUID userId(Authentication auth) { return UUID.fromString(auth.getName()); }
}
