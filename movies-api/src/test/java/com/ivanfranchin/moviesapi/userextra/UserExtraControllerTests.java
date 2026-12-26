package com.ivanfranchin.moviesapi.userextra;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.ivanfranchin.moviesapi.security.JwtAuthConverter;
import com.ivanfranchin.moviesapi.security.SecurityConfig;
import com.ivanfranchin.moviesapi.userextra.dto.UserExtraRequest;
import com.ivanfranchin.moviesapi.userextra.exception.UserExtraNotFoundException;
import com.ivanfranchin.moviesapi.userextra.model.UserExtra;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import tools.jackson.databind.json.JsonMapper;

@WebMvcTest(UserExtraController.class)
@Import(SecurityConfig.class)
class UserExtraControllerTests {

  @Autowired MockMvc mockMvc;

  @Autowired JsonMapper jsonMapper;

  @MockitoBean UserExtraService userExtraService;

  @MockitoBean JwtAuthConverter jwtAuthConverter;

  @MockitoBean JwtDecoder jwtDecoder;

  @Test
  void getUserExtra_asUser_returns200() throws Exception {
    when(userExtraService.validateAndGetUserExtra("alice"))
        .thenReturn(newUserExtra("alice", "avatar1"));

    mockMvc
        .perform(get("/api/userextras/me").with(user()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.username").value("alice"))
        .andExpect(jsonPath("$.avatar").value("avatar1"));
  }

  @Test
  void getUserExtra_asAdmin_returns200() throws Exception {
    when(userExtraService.validateAndGetUserExtra("admin"))
        .thenReturn(newUserExtra("admin", "avatar2"));

    mockMvc
        .perform(get("/api/userextras/me").with(admin()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.username").value("admin"))
        .andExpect(jsonPath("$.avatar").value("avatar2"));
  }

  @Test
  void getUserExtra_unauthenticated_returns401() throws Exception {
    mockMvc.perform(get("/api/userextras/me")).andExpect(status().isUnauthorized());
  }

  @Test
  void getUserExtra_notFound_returns404() throws Exception {
    when(userExtraService.validateAndGetUserExtra("alice"))
        .thenThrow(new UserExtraNotFoundException("alice"));

    mockMvc.perform(get("/api/userextras/me").with(user())).andExpect(status().isNotFound());
  }

  @Test
  void saveUserExtra_existingUser_returns200() throws Exception {
    UserExtra existing = newUserExtra("alice", "old-avatar");
    when(userExtraService.getUserExtra("alice")).thenReturn(Optional.of(existing));
    when(userExtraService.saveUserExtra(any(UserExtra.class)))
        .thenAnswer(invocation -> invocation.getArgument(0));

    UserExtraRequest request = new UserExtraRequest("new-avatar");

    mockMvc
        .perform(
            post("/api/userextras/me")
                .with(user())
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonMapper.writeValueAsString(request)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.username").value("alice"))
        .andExpect(jsonPath("$.avatar").value("new-avatar"));
  }

  @Test
  void saveUserExtra_newUser_createsUserExtra() throws Exception {
    when(userExtraService.getUserExtra("alice")).thenReturn(Optional.empty());
    when(userExtraService.saveUserExtra(any(UserExtra.class)))
        .thenAnswer(invocation -> invocation.getArgument(0));

    UserExtraRequest request = new UserExtraRequest("new-avatar");

    mockMvc
        .perform(
            post("/api/userextras/me")
                .with(user())
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonMapper.writeValueAsString(request)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.username").value("alice"))
        .andExpect(jsonPath("$.avatar").value("new-avatar"));

    verify(userExtraService).saveUserExtra(any(UserExtra.class));
  }

  @Test
  void saveUserExtra_unauthenticated_returns401() throws Exception {
    UserExtraRequest request = new UserExtraRequest("new-avatar");

    mockMvc
        .perform(
            post("/api/userextras/me")
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonMapper.writeValueAsString(request)))
        .andExpect(status().isUnauthorized());
  }

  private RequestPostProcessor admin() {
    return jwt()
        .jwt(jwt -> jwt.subject("admin").claim("preferred_username", "admin"))
        .authorities(new SimpleGrantedAuthority("ROLE_MOVIES_ADMIN"));
  }

  private RequestPostProcessor user() {
    return jwt()
        .jwt(jwt -> jwt.subject("alice").claim("preferred_username", "alice"))
        .authorities(new SimpleGrantedAuthority("ROLE_MOVIES_USER"));
  }

  private UserExtra newUserExtra(String username, String avatar) {
    UserExtra userExtra = new UserExtra(username);
    userExtra.setAvatar(avatar);
    return userExtra;
  }
}
