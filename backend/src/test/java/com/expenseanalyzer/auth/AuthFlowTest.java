package com.expenseanalyzer.auth;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*; import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import org.junit.jupiter.api.Test; import org.springframework.beans.factory.annotation.Autowired; import org.springframework.boot.test.context.SpringBootTest; import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc; import org.springframework.http.MediaType; import org.springframework.test.web.servlet.MockMvc;
@SpringBootTest @AutoConfigureMockMvc
class AuthFlowTest{
 @Autowired MockMvc mvc;
 @Test void registerLoginAndReadCurrentUser()throws Exception{
  String body="{\"name\":\"Ada Lovelace\",\"email\":\"ADA@example.com\",\"password\":\"correct-horse\"}";
  String response=mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isCreated()).andExpect(jsonPath("$.tokenType").value("Bearer")).andExpect(jsonPath("$.user.email").value("ada@example.com")).andReturn().getResponse().getContentAsString();
  String token=com.jayway.jsonpath.JsonPath.read(response,"$.accessToken");
  mvc.perform(get("/api/users/me").header("Authorization","Bearer "+token)).andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Ada Lovelace"));
  mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content("{\"email\":\"ada@example.com\",\"password\":\"correct-horse\"}")).andExpect(status().isOk()).andExpect(jsonPath("$.accessToken").isNotEmpty());
 }
 @Test void rejectsInvalidInputAndProtectedRequests()throws Exception{
  mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"\",\"email\":\"bad\",\"password\":\"short\"}")).andExpect(status().isBadRequest()).andExpect(jsonPath("$.details.email").exists()).andExpect(jsonPath("$.details.password").exists());
  mvc.perform(get("/api/users/me")).andExpect(status().isUnauthorized());
 }
 @Test void allowsFrontendCorsPreflight()throws Exception{
  mvc.perform(options("/api/auth/register").header("Origin","http://127.0.0.1:5174").header("Access-Control-Request-Method","POST").header("Access-Control-Request-Headers","content-type"))
   .andExpect(status().isOk()).andExpect(header().string("Access-Control-Allow-Origin","http://127.0.0.1:5174")).andExpect(header().string("Access-Control-Allow-Methods",org.hamcrest.Matchers.containsString("POST")));
 }}
