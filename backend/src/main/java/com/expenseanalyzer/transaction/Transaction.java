package com.expenseanalyzer.transaction;

import com.expenseanalyzer.user.AppUser;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "transactions", indexes = {
        @Index(name = "idx_transactions_user_date", columnList = "user_id,transaction_date")
})
public class Transaction {
    @Id private UUID id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 10)
    private TransactionType type;
    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal amount;
    @Column(nullable = false, length = 60)
    private String category;
    @Column(nullable = false, length = 160)
    private String description;
    @Column(name = "transaction_date", nullable = false)
    private LocalDate date;
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Transaction() {}
    public Transaction(AppUser user, TransactionType type, BigDecimal amount, String category, String description, LocalDate date) {
        this.id = UUID.randomUUID(); this.user = user; this.type = type; this.amount = amount;
        this.category = category; this.description = description; this.date = date;
    }
    public void update(TransactionType type, BigDecimal amount, String category, String description, LocalDate date) {
        this.type = type; this.amount = amount; this.category = category; this.description = description; this.date = date;
    }
    @PrePersist void createTimestamps() { Instant now = Instant.now(); if (id == null) id = UUID.randomUUID(); createdAt = now; updatedAt = now; }
    @PreUpdate void updateTimestamp() { updatedAt = Instant.now(); }
    public UUID getId() { return id; }
    public TransactionType getType() { return type; }
    public BigDecimal getAmount() { return amount; }
    public String getCategory() { return category; }
    public String getDescription() { return description; }
    public LocalDate getDate() { return date; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
