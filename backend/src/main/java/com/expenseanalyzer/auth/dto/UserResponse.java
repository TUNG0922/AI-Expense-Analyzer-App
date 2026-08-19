package com.expenseanalyzer.auth.dto;
import java.time.Instant; import java.util.UUID; import com.expenseanalyzer.user.AppUser;
public record UserResponse(UUID id,String name,String email,Instant createdAt){public static UserResponse from(AppUser u){return new UserResponse(u.getId(),u.getName(),u.getEmail(),u.getCreatedAt());}}
