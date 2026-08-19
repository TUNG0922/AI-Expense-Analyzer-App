package com.expenseanalyzer.transaction;

import com.expenseanalyzer.common.NotFoundException;
import com.expenseanalyzer.transaction.dto.TransactionRequest;
import com.expenseanalyzer.transaction.dto.TransactionResponse;
import com.expenseanalyzer.transaction.dto.TransactionImportRequest;
import com.expenseanalyzer.transaction.dto.TransactionImportResponse;
import com.expenseanalyzer.user.UserRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TransactionService {
    private final TransactionRepository transactions;
    private final UserRepository users;
    private final TransactionCategorizer categorizer;
    public TransactionService(TransactionRepository transactions, UserRepository users, TransactionCategorizer categorizer) {
        this.transactions = transactions; this.users = users; this.categorizer = categorizer;
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> list(UUID userId, String search, TransactionType type, String category, LocalDate from, LocalDate to) {
        String term = search == null ? "" : search.trim().toLowerCase(Locale.ROOT);
        String categoryTerm = category == null ? "" : category.trim().toLowerCase(Locale.ROOT);
        return transactions.findAllByUserIdOrderByDateDescCreatedAtDesc(userId).stream()
                .filter(t -> term.isEmpty() || t.getDescription().toLowerCase(Locale.ROOT).contains(term) || t.getCategory().toLowerCase(Locale.ROOT).contains(term))
                .filter(t -> type == null || t.getType() == type)
                .filter(t -> categoryTerm.isEmpty() || t.getCategory().toLowerCase(Locale.ROOT).equals(categoryTerm))
                .filter(t -> from == null || !t.getDate().isBefore(from))
                .filter(t -> to == null || !t.getDate().isAfter(to))
                .map(TransactionResponse::from).toList();
    }
    @Transactional
    public TransactionResponse create(UUID userId, TransactionRequest request) {
        var user = users.findById(userId).orElseThrow(() -> new NotFoundException("User not found"));
        String description = clean(request.description());
        return TransactionResponse.from(transactions.save(new Transaction(user, request.type(), request.amount(), categorizer.resolve(description, request.category()), description, request.date())));
    }
    @Transactional
    public TransactionResponse update(UUID userId, UUID id, TransactionRequest request) {
        var transaction = owned(userId, id);
        String description = clean(request.description());
        transaction.update(request.type(), request.amount(), categorizer.resolve(description, request.category()), description, request.date());
        return TransactionResponse.from(transaction);
    }
    @Transactional
    public TransactionImportResponse importAll(UUID userId, TransactionImportRequest request) {
        var user = users.findById(userId).orElseThrow(() -> new NotFoundException("User not found"));
        var values = request.transactions().stream()
                .map(item -> { String description = clean(item.description()); return new Transaction(user, item.type(), item.amount(), categorizer.resolve(description, item.category()), description, item.date()); })
                .toList();
        transactions.saveAll(values);
        return new TransactionImportResponse(values.size());
    }    @Transactional public void delete(UUID userId, UUID id) { transactions.delete(owned(userId, id)); }
    private Transaction owned(UUID userId, UUID id) { return transactions.findByIdAndUserId(id, userId).orElseThrow(() -> new NotFoundException("Transaction not found")); }
    private String clean(String value) { return value.trim(); }
}
