package com.expenseanalyzer.auth;
import org.springframework.http.HttpStatus; import org.springframework.web.bind.annotation.*; import com.expenseanalyzer.auth.dto.*; import jakarta.validation.Valid;
@RestController @RequestMapping("/api/auth")
public class AuthController{
 private final AuthService auth; public AuthController(AuthService auth){this.auth=auth;}
 @PostMapping("/register") @ResponseStatus(HttpStatus.CREATED) AuthResponse register(@Valid @RequestBody RegisterRequest request){return auth.register(request);}
 @PostMapping("/login") AuthResponse login(@Valid @RequestBody LoginRequest request){return auth.login(request);}
}
