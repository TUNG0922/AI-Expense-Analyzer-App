package com.expenseanalyzer.auth;

import java.nio.charset.StandardCharsets; import java.time.*; import java.util.Date; import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value; import org.springframework.stereotype.Service;
import com.expenseanalyzer.user.AppUser; import io.jsonwebtoken.*; import io.jsonwebtoken.security.Keys;
@Service
public class JwtService{
 private final SecretKey key; private final Duration expiration;
 public JwtService(@Value("${app.jwt.secret}") String secret,@Value("${app.jwt.expiration}") Duration expiration){this.key=Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));this.expiration=expiration;}
 public String createToken(AppUser user){Instant now=Instant.now();return Jwts.builder().subject(user.getId().toString()).claim("email",user.getEmail()).issuedAt(Date.from(now)).expiration(Date.from(now.plus(expiration))).signWith(key).compact();}
 public Claims parseToken(String token){return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();}
 public long expirationSeconds(){return expiration.toSeconds();}
}
