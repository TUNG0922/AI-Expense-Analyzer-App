package com.expenseanalyzer.auth;

import java.util.Locale; import org.springframework.security.crypto.password.PasswordEncoder; import org.springframework.stereotype.Service; import org.springframework.transaction.annotation.Transactional;
import com.expenseanalyzer.auth.dto.*; import com.expenseanalyzer.common.*; import com.expenseanalyzer.user.*;
@Service
public class AuthService{
 private final UserRepository users; private final PasswordEncoder passwords; private final JwtService jwt;
 public AuthService(UserRepository users,PasswordEncoder passwords,JwtService jwt){this.users=users;this.passwords=passwords;this.jwt=jwt;}
 @Transactional public AuthResponse register(RegisterRequest request){String email=normalize(request.email());if(users.existsByEmail(email))throw new ConflictException("An account with this email already exists");AppUser user=users.save(new AppUser(request.name().trim(),email,passwords.encode(request.password())));return response(user);}
 @Transactional(readOnly=true) public AuthResponse login(LoginRequest request){AppUser user=users.findByEmail(normalize(request.email())).orElseThrow(()->new UnauthorizedException("Invalid email or password"));if(!passwords.matches(request.password(),user.getPasswordHash()))throw new UnauthorizedException("Invalid email or password");return response(user);}
 private AuthResponse response(AppUser user){return new AuthResponse(jwt.createToken(user),"Bearer",jwt.expirationSeconds(),UserResponse.from(user));}
 private String normalize(String email){return email.trim().toLowerCase(Locale.ROOT);}
}
