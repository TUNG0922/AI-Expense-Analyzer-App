package com.expenseanalyzer.budget;

import com.expenseanalyzer.budget.dto.*;
import com.expenseanalyzer.common.BadRequestException;
import jakarta.validation.Valid;
import java.time.YearMonth;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/budgets")
public class BudgetController {
    private final BudgetService service; public BudgetController(BudgetService service){this.service=service;}
    @GetMapping List<BudgetResponse> list(Authentication auth,@RequestParam String month){return service.list(userId(auth),parse(month));}
    @PostMapping @ResponseStatus(HttpStatus.CREATED) BudgetResponse create(Authentication auth,@RequestParam String month,@Valid @RequestBody BudgetRequest request){return service.create(userId(auth),parse(month),request);}
    @PutMapping("/{id}") BudgetResponse update(Authentication auth,@PathVariable UUID id,@Valid @RequestBody BudgetRequest request){return service.update(userId(auth),id,request);}
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) void delete(Authentication auth,@PathVariable UUID id){service.delete(userId(auth),id);}
    private UUID userId(Authentication auth){return UUID.fromString(auth.getName());}
    private YearMonth parse(String value){try{return YearMonth.parse(value);}catch(DateTimeParseException e){throw new BadRequestException("month must use YYYY-MM");}}
}
