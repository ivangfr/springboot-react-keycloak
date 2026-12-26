package com.ivanfranchin.moviesapi.security;

import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.setup.MockMvcBuilders.webAppContextSetup;

import com.ivanfranchin.moviesapi.movie.MovieService;
import com.ivanfranchin.moviesapi.movie.MoviesController;
import com.ivanfranchin.moviesapi.movie.mapper.MovieDtoMapper;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpMethod;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.context.WebApplicationContext;

@WebMvcTest(MoviesController.class)
@Import({SecurityConfig.class, CorsConfig.class})
@TestPropertySource(properties = "app.cors.allowed-origins=http://localhost:3000")
class CorsConfigTests {

  @Autowired private WebApplicationContext webApplicationContext;

  @MockitoBean private MovieService movieService;

  @MockitoBean private MovieDtoMapper movieDtoMapper;

  @MockitoBean private JwtAuthConverter jwtAuthConverter;

  @MockitoBean private JwtDecoder jwtDecoder;

  private MockMvc mockMvc() {
    return webAppContextSetup(webApplicationContext).apply(springSecurity()).build();
  }

  @Test
  void preflight_allowedOrigin_receivesCorsHeaders() throws Exception {
    mockMvc()
        .perform(
            options("/api/movies")
                .header("Origin", "http://localhost:3000")
                .header("Access-Control-Request-Method", HttpMethod.GET.name()))
        .andExpect(status().isOk())
        .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:3000"))
        .andExpect(header().string("Access-Control-Allow-Credentials", "true"));
  }

  @Test
  void preflight_disallowedOrigin_doesNotReceiveCorsHeaders() throws Exception {
    mockMvc()
        .perform(
            options("/api/movies")
                .header("Origin", "http://evil.example.com")
                .header("Access-Control-Request-Method", HttpMethod.GET.name()))
        .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
  }

  @Test
  void simpleGet_allowedOrigin_receivesAllowOriginHeader() throws Exception {
    when(movieService.getMovies()).thenReturn(List.of());

    mockMvc()
        .perform(get("/api/movies").header("Origin", "http://localhost:3000"))
        .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:3000"))
        .andExpect(header().string("Access-Control-Allow-Credentials", "true"));
  }

  @Test
  void simpleGet_disallowedOrigin_doesNotReceiveAllowOriginHeader() throws Exception {
    when(movieService.getMovies()).thenReturn(List.of());

    mockMvc()
        .perform(get("/api/movies").header("Origin", "http://evil.example.com"))
        .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
  }

  @Test
  void preflight_wildcardMethodsAndHeaders_areReflectedInResponse() throws Exception {
    mockMvc()
        .perform(
            options("/api/movies")
                .header("Origin", "http://localhost:3000")
                .header("Access-Control-Request-Method", HttpMethod.POST.name())
                .header("Access-Control-Request-Headers", "X-Custom-Header, Content-Type"))
        .andExpect(status().isOk())
        .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:3000"))
        .andExpect(header().exists("Access-Control-Allow-Methods"))
        .andExpect(header().exists("Access-Control-Allow-Headers"));
  }
}
