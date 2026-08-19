package com.expenseanalyzer.user;
import java.util.UUID; import org.springframework.security.core.annotation.AuthenticationPrincipal; import org.springframework.web.bind.annotation.*; import com.expenseanalyzer.auth.dto.UserResponse; import com.expenseanalyzer.common.UnauthorizedException;
@RestController @RequestMapping("/api/users")
public class UserController{
 private final UserRepository users; public UserController(UserRepository users){this.users=users;}
 @GetMapping("/me") UserResponse me(@AuthenticationPrincipal String userId){return users.findById(UUID.fromString(userId)).map(UserResponse::from).orElseThrow(()->new UnauthorizedException("User no longer exists"));}
}
