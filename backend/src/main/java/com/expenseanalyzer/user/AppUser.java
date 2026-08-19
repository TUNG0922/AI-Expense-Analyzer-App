package com.expenseanalyzer.user;

import java.time.Instant;
import java.util.UUID;
import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class AppUser {
    @Id private UUID id;
    @Column(nullable=false,length=100) private String name;
    @Column(nullable=false,unique=true,length=320) private String email;
    @Column(name="password_hash",nullable=false,length=100) private String passwordHash;
    @Column(name="created_at",nullable=false,updatable=false) private Instant createdAt;
    protected AppUser() {}
    public AppUser(String name,String email,String passwordHash){this.id=UUID.randomUUID();this.name=name;this.email=email;this.passwordHash=passwordHash;}
    @PrePersist void prePersist(){if(id==null)id=UUID.randomUUID();if(createdAt==null)createdAt=Instant.now();}
    public UUID getId(){return id;} public String getName(){return name;} public String getEmail(){return email;}
    public String getPasswordHash(){return passwordHash;} public Instant getCreatedAt(){return createdAt;}
}
