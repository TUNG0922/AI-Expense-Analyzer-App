package com.expenseanalyzer.ai;

import com.expenseanalyzer.ai.dto.*;
import com.expenseanalyzer.common.BadRequestException;
import jakarta.validation.Valid;
import java.time.YearMonth;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.UUID;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/ai")
public class AiExpenseController {
    private final AiExpenseService service;public AiExpenseController(AiExpenseService service){this.service=service;}
    @PostMapping("/categorize") CategorizationResponse categorize(@Valid @RequestBody CategorizationRequest request){return service.categorize(request.description());}
    @GetMapping("/insights") List<InsightResponse> insights(Authentication auth,@RequestParam String month){return service.insights(user(auth),parse(month));}
    @PostMapping("/ask") QuestionResponse ask(Authentication auth,@RequestParam String month,@Valid @RequestBody QuestionRequest request){return service.answer(user(auth),parse(month),request.question());}
    private UUID user(Authentication auth){return UUID.fromString(auth.getName());}
    private YearMonth parse(String value){try{return YearMonth.parse(value);}catch(DateTimeParseException e){throw new BadRequestException("month must use YYYY-MM");}}
}
