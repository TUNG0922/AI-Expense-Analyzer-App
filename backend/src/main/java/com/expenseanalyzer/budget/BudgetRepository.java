package com.expenseanalyzer.budget;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BudgetRepository extends JpaRepository<Budget, UUID> {
    List<Budget> findAllByUserIdAndMonthOrderByCategory(UUID userId, LocalDate month);
    Optional<Budget> findByUserIdAndMonthAndCategoryIgnoreCase(UUID userId, LocalDate month, String category);
    Optional<Budget> findByIdAndUserId(UUID id, UUID userId);
}
