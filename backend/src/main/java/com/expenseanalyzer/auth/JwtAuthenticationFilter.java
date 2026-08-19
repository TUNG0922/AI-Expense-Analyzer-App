package com.expenseanalyzer.auth;

import java.io.IOException; import java.util.*;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken; import org.springframework.security.core.context.SecurityContextHolder; import org.springframework.stereotype.Component; import org.springframework.web.filter.OncePerRequestFilter;
import com.expenseanalyzer.user.UserRepository; import io.jsonwebtoken.JwtException; import jakarta.servlet.*; import jakarta.servlet.http.*;
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter{
 private final JwtService jwtService; private final UserRepository users;
 public JwtAuthenticationFilter(JwtService jwtService,UserRepository users){this.jwtService=jwtService;this.users=users;}
 @Override protected void doFilterInternal(HttpServletRequest request,HttpServletResponse response,FilterChain chain)throws ServletException,IOException{
  String header=request.getHeader("Authorization");
  if(header!=null&&header.startsWith("Bearer ")&&SecurityContextHolder.getContext().getAuthentication()==null){
   try{UUID id=UUID.fromString(jwtService.parseToken(header.substring(7)).getSubject());users.findById(id).ifPresent(user->{var auth=new UsernamePasswordAuthenticationToken(user.getId().toString(),null,List.of());auth.setDetails(user);SecurityContextHolder.getContext().setAuthentication(auth);});}
   catch(JwtException|IllegalArgumentException ignored){SecurityContextHolder.clearContext();}
  }
  chain.doFilter(request,response);
 }
}
