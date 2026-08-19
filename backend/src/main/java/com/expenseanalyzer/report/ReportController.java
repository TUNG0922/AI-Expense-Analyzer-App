package com.expenseanalyzer.report;

import com.expenseanalyzer.common.BadRequestException;
import com.expenseanalyzer.report.dto.MonthlyReportResponse;
import java.time.YearMonth;
import java.time.format.DateTimeParseException;
import java.util.UUID;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/reports")
public class ReportController {
    private final ReportService service;public ReportController(ReportService service){this.service=service;}
    @GetMapping("/monthly") MonthlyReportResponse monthly(Authentication auth,@RequestParam String month){return service.monthly(UUID.fromString(auth.getName()),parse(month));}
    private YearMonth parse(String value){try{return YearMonth.parse(value);}catch(DateTimeParseException e){throw new BadRequestException("month must use YYYY-MM");}}
}
