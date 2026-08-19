package com.expenseanalyzer.common;

import java.time.Instant; import java.util.*; import org.springframework.http.*; import org.springframework.web.bind.MethodArgumentNotValidException; import org.springframework.web.bind.annotation.*;
@RestControllerAdvice
public class ApiExceptionHandler{
 @ExceptionHandler(ConflictException.class) ResponseEntity<Map<String,Object>> conflict(ConflictException e){return error(HttpStatus.CONFLICT,e.getMessage(),null);}
 @ExceptionHandler(UnauthorizedException.class) ResponseEntity<Map<String,Object>> unauthorized(UnauthorizedException e){return error(HttpStatus.UNAUTHORIZED,e.getMessage(),null);}
 @ExceptionHandler(NotFoundException.class) ResponseEntity<Map<String,Object>> notFound(NotFoundException e){return error(HttpStatus.NOT_FOUND,e.getMessage(),null);}
 @ExceptionHandler(BadRequestException.class) ResponseEntity<Map<String,Object>> badRequest(BadRequestException e){return error(HttpStatus.BAD_REQUEST,e.getMessage(),null);}
 @ExceptionHandler(MethodArgumentNotValidException.class) ResponseEntity<Map<String,Object>> validation(MethodArgumentNotValidException e){Map<String,String> fields=new LinkedHashMap<>();e.getBindingResult().getFieldErrors().forEach(x->fields.putIfAbsent(x.getField(),x.getDefaultMessage()));return error(HttpStatus.BAD_REQUEST,"Validation failed",fields);}
 private ResponseEntity<Map<String,Object>> error(HttpStatus status,String message,Object details){Map<String,Object> body=new LinkedHashMap<>();body.put("timestamp",Instant.now().toString());body.put("status",status.value());body.put("error",status.getReasonPhrase());body.put("message",message);if(details!=null)body.put("details",details);return ResponseEntity.status(status).body(body);}
}
