package com.expenseanalyzer.budget;

import com.expenseanalyzer.budget.dto.BudgetRequest;
import com.expenseanalyzer.budget.dto.BudgetResponse;
import com.expenseanalyzer.common.ConflictException;
import com.expenseanalyzer.common.NotFoundException;
import com.expenseanalyzer.transaction.TransactionRepository;
import com.expenseanalyzer.transaction.TransactionType;
import com.expenseanalyzer.user.UserRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BudgetService {
    private final BudgetRepository budgets; private final TransactionRepository transactions; private final UserRepository users;
    public BudgetService(BudgetRepository budgets, TransactionRepository transactions, UserRepository users) { this.budgets=budgets;this.transactions=transactions;this.users=users; }

    @Transactional(readOnly=true)
    public List<BudgetResponse> list(UUID userId, YearMonth month) {
        Map<String,BigDecimal> actuals=new HashMap<>();
        transactions.findAllByUserIdOrderByDateDescCreatedAtDesc(userId).stream()
                .filter(t -> t.getType()==TransactionType.EXPENSE && YearMonth.from(t.getDate()).equals(month))
                .forEach(t -> actuals.merge(t.getCategory().toLowerCase(Locale.ROOT),t.getAmount(),BigDecimal::add));
        return budgets.findAllByUserIdAndMonthOrderByCategory(userId,month.atDay(1)).stream()
                .map(b -> response(b,actuals.getOrDefault(b.getCategory().toLowerCase(Locale.ROOT),BigDecimal.ZERO))).toList();
    }
    @Transactional
    public BudgetResponse create(UUID userId, YearMonth month, BudgetRequest request) {
        String category=request.category().trim();
        if(budgets.findByUserIdAndMonthAndCategoryIgnoreCase(userId,month.atDay(1),category).isPresent()) throw new ConflictException("A budget already exists for this category and month");
        var user=users.findById(userId).orElseThrow(()->new NotFoundException("User not found"));
        return response(budgets.save(new Budget(user,month.atDay(1),category,request.amount())),BigDecimal.ZERO);
    }
    @Transactional
    public BudgetResponse update(UUID userId, UUID id, BudgetRequest request) {
        var budget=owned(userId,id); budget.updateAmount(request.amount());
        return response(budget,actualFor(userId,budget));
    }
    @Transactional public void delete(UUID userId,UUID id){budgets.delete(owned(userId,id));}
    private Budget owned(UUID userId,UUID id){return budgets.findByIdAndUserId(id,userId).orElseThrow(()->new NotFoundException("Budget not found"));}
    private BigDecimal actualFor(UUID userId,Budget budget){return transactions.findAllByUserIdOrderByDateDescCreatedAtDesc(userId).stream().filter(t->t.getType()==TransactionType.EXPENSE&&YearMonth.from(t.getDate()).equals(YearMonth.from(budget.getMonth()))&&t.getCategory().equalsIgnoreCase(budget.getCategory())).map(t->t.getAmount()).reduce(BigDecimal.ZERO,BigDecimal::add);}
    private BudgetResponse response(Budget budget,BigDecimal actual){BigDecimal limit=budget.getAmount();double percentage=actual.multiply(BigDecimal.valueOf(100)).divide(limit,2,RoundingMode.HALF_UP).doubleValue();String status=percentage>=100?"OVER_BUDGET":percentage>=80?"NEAR_LIMIT":"ON_TRACK";return new BudgetResponse(budget.getId(),YearMonth.from(budget.getMonth()).toString(),budget.getCategory(),limit,actual,limit.subtract(actual),percentage,status);}
}
