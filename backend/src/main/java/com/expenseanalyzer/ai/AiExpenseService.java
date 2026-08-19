package com.expenseanalyzer.ai;

import com.expenseanalyzer.ai.dto.*;
import com.expenseanalyzer.budget.BudgetService;
import com.expenseanalyzer.report.ReportService;
import com.expenseanalyzer.report.dto.MonthlyReportResponse;
import com.expenseanalyzer.transaction.*;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.YearMonth;
import java.util.*;
import org.springframework.stereotype.Service;

@Service
public class AiExpenseService {
    private final ReportService reports; private final BudgetService budgets; private final TransactionRepository transactions; private final TransactionCategorizer categorizer;
    public AiExpenseService(ReportService reports,BudgetService budgets,TransactionRepository transactions,TransactionCategorizer categorizer){this.reports=reports;this.budgets=budgets;this.transactions=transactions;this.categorizer=categorizer;}

    public CategorizationResponse categorize(String description){String category=categorizer.resolve(description,"Auto-detect");return new CategorizationResponse(description,category,category.equals("Other")?.35:.92,"merchant-rule");}
    public List<InsightResponse> insights(UUID userId,YearMonth month){
        MonthlyReportResponse report=reports.monthly(userId,month);List<InsightResponse> result=new ArrayList<>();
        if(report.transactionCount()==0){return List.of(new InsightResponse("INFO","Ready when you are","Add or import transactions to receive data-grounded insights.","Add a transaction"));}
        if(report.balance().signum()<0)result.add(new InsightResponse("WARNING","Spending exceeds income","You spent "+money(report.balance().abs())+" more than you earned this month.","Review your largest categories"));
        else if(report.income().signum()>0){BigDecimal rate=report.balance().multiply(BigDecimal.valueOf(100)).divide(report.income(),0,RoundingMode.HALF_UP);result.add(new InsightResponse("SUCCESS","Monthly saving rate",rate+"% of this month's income remains after expenses.",rate.intValue()<20?"Aim to retain at least 20%":"Keep up the healthy margin"));}
        if(!report.categories().isEmpty()){var top=report.categories().getFirst();result.add(new InsightResponse("INFO","Top spending category",top.category()+" accounts for "+Math.round(top.percentage())+"% of expenses ("+money(top.amount())+").","Open category transactions"));}
        Double change=report.expenseComparison().percentageChange();if(change!=null&&Math.abs(change)>=10){boolean up=change>0;result.add(new InsightResponse(up?"WARNING":"SUCCESS",up?"Expenses increased":"Expenses decreased","Spending is "+Math.round(Math.abs(change))+"% "+(up?"higher":"lower")+" than last month.",up?"Check what changed":"Maintain this trend"));}
        long over=budgets.list(userId,month).stream().filter(b->b.status().equals("OVER_BUDGET")).count();if(over>0)result.add(new InsightResponse("WARNING","Budget attention needed",over+" "+(over==1?"category is":"categories are")+" over budget.","Review monthly budgets"));
        return result.stream().limit(4).toList();
    }
    public QuestionResponse answer(UUID userId,YearMonth month,ExpenseQuestion question){MonthlyReportResponse report=reports.monthly(userId,month);String answer=switch(question){
        case TOTAL_SPENDING -> "You spent "+money(report.expenses())+" across "+report.transactionCount()+" transactions in "+label(month)+".";
        case TOP_CATEGORY -> report.categories().isEmpty()?"There are no expenses to categorize in "+label(month)+".":report.categories().getFirst().category()+" was your largest category at "+money(report.categories().getFirst().amount())+" ("+Math.round(report.categories().getFirst().percentage())+"% of expenses).";
        case MONTH_COMPARISON -> comparisonAnswer(report,month);
        case BUDGET_STATUS -> budgetAnswer(userId,month);
        case LARGEST_EXPENSE -> largestAnswer(userId,month);
    };return new QuestionResponse(question,month.toString(),answer);}
    private String comparisonAnswer(MonthlyReportResponse report,YearMonth month){Double change=report.expenseComparison().percentageChange();if(change==null)return "There is not enough previous-month spending data for a percentage comparison.";return "Expenses in "+label(month)+" were "+Math.round(Math.abs(change))+"% "+(change>=0?"higher":"lower")+" than the previous month.";}
    private String budgetAnswer(UUID userId,YearMonth month){var values=budgets.list(userId,month);if(values.isEmpty())return "You have not set any budgets for "+label(month)+".";long over=values.stream().filter(b->b.status().equals("OVER_BUDGET")).count();long near=values.stream().filter(b->b.status().equals("NEAR_LIMIT")).count();return over==0&&near==0?"All "+values.size()+" budgets are currently on track.":over+" budgets are over their limit and "+near+" are near their limit.";}
    private String largestAnswer(UUID userId,YearMonth month){return transactions.findAllByUserIdOrderByDateDescCreatedAtDesc(userId).stream().filter(t->t.getType()==TransactionType.EXPENSE&&YearMonth.from(t.getDate()).equals(month)).max(Comparator.comparing(Transaction::getAmount)).map(t->"Your largest expense was "+t.getDescription()+" at "+money(t.getAmount())+" in "+t.getCategory()+".").orElse("There are no expenses in "+label(month)+".");}
    private String money(BigDecimal value){return "RM "+value.setScale(2,RoundingMode.HALF_UP);}
    private String label(YearMonth month){return month.getMonth().name().substring(0,1)+month.getMonth().name().substring(1).toLowerCase()+" "+month.getYear();}
}
