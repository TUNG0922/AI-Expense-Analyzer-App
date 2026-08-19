package com.expenseanalyzer.budget;

import com.expenseanalyzer.user.AppUser;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "budgets", uniqueConstraints = @UniqueConstraint(name = "uk_budget_user_month_category", columnNames = {"user_id", "budget_month", "category"}))
public class Budget {
    @Id private UUID id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;
    @Column(name = "budget_month", nullable = false) private LocalDate month;
    @Column(nullable = false, length = 60) private String category;
    @Column(nullable = false, precision = 14, scale = 2) private BigDecimal amount;
    @Column(name = "created_at", nullable = false, updatable = false) private Instant createdAt;
    @Column(name = "updated_at", nullable = false) private Instant updatedAt;
    protected Budget() {}
    public Budget(AppUser user, LocalDate month, String category, BigDecimal amount) { this.id=UUID.randomUUID(); this.user=user; this.month=month; this.category=category; this.amount=amount; }
    public void updateAmount(BigDecimal amount) { this.amount=amount; }
    @PrePersist void createTimestamps(){Instant now=Instant.now();if(id==null)id=UUID.randomUUID();createdAt=now;updatedAt=now;}
    @PreUpdate void updateTimestamp(){updatedAt=Instant.now();}
    public UUID getId(){return id;} public LocalDate getMonth(){return month;} public String getCategory(){return category;} public BigDecimal getAmount(){return amount;}
}
