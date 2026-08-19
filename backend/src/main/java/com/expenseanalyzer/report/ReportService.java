package com.expenseanalyzer.report;

import com.expenseanalyzer.report.dto.*;
import com.expenseanalyzer.transaction.Transaction;
import com.expenseanalyzer.transaction.TransactionRepository;
import com.expenseanalyzer.transaction.TransactionType;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.YearMonth;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReportService {
    private final TransactionRepository transactions;
    public ReportService(TransactionRepository transactions){this.transactions=transactions;}
    @Transactional(readOnly=true)
    public MonthlyReportResponse monthly(UUID userId,YearMonth month){
        List<Transaction> all=transactions.findAllByUserIdOrderByDateDescCreatedAtDesc(userId);
        Totals current=totals(all,month);Totals previous=totals(all,month.minusMonths(1));
        Map<String,BigDecimal> categoryTotals=new HashMap<>();
        all.stream().filter(t->t.getType()==TransactionType.EXPENSE&&YearMonth.from(t.getDate()).equals(month)).forEach(t->categoryTotals.merge(t.getCategory(),t.getAmount(),BigDecimal::add));
        List<CategorySummary> categories=categoryTotals.entrySet().stream().sorted(Map.Entry.<String,BigDecimal>comparingByValue().reversed()).map(e->new CategorySummary(e.getKey(),e.getValue(),current.expenses.signum()==0?0:e.getValue().multiply(BigDecimal.valueOf(100)).divide(current.expenses,2,RoundingMode.HALF_UP).doubleValue())).toList();
        List<MonthlyTrend> trends=new ArrayList<>();for(int i=5;i>=0;i--){YearMonth value=month.minusMonths(i);Totals total=totals(all,value);trends.add(new MonthlyTrend(value.toString(),total.income,total.expenses,total.income.subtract(total.expenses)));}
        return new MonthlyReportResponse(month.toString(),current.income,current.expenses,current.income.subtract(current.expenses),current.count,comparison(current.income,previous.income),comparison(current.expenses,previous.expenses),categories,trends);
    }
    private Totals totals(List<Transaction> all,YearMonth month){BigDecimal income=BigDecimal.ZERO,expenses=BigDecimal.ZERO;int count=0;for(Transaction t:all){if(!YearMonth.from(t.getDate()).equals(month))continue;count++;if(t.getType()==TransactionType.INCOME)income=income.add(t.getAmount());else expenses=expenses.add(t.getAmount());}return new Totals(income,expenses,count);}
    private MonthComparison comparison(BigDecimal current,BigDecimal previous){BigDecimal difference=current.subtract(previous);Double percent=previous.signum()==0?null:difference.multiply(BigDecimal.valueOf(100)).divide(previous,2,RoundingMode.HALF_UP).doubleValue();return new MonthComparison(current,previous,difference,percent);}
    private record Totals(BigDecimal income,BigDecimal expenses,int count){}
}
