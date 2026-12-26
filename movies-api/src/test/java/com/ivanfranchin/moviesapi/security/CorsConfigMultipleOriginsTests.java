package com.ivanfranchin.moviesapi.security;

import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.setup.MockMvcBuilders.webAppContextSetup;

import com.ivanfranchin.moviesapi.movie.MovieService;
import com.ivanfranchin.moviesapi.movie.MoviesController;
import com.ivanfranchin.moviesapi.movie.mapper.MovieDtoMapper;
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
@TestPropertySource(
    properties = "app.cors.allowed-origins=http://localhost:3000,http://localhost:4000")
class CorsConfigMultipleOriginsTests {

  @Autowired private WebApplicationContext webApplicationContext;

  @MockitoBean private MovieService movieService;

  @MockitoBean private MovieDtoMapper movieDtoMapper;

  @MockitoBean private JwtAuthConverter jwtAuthConverter;

  @MockitoBean private JwtDecoder jwtDecoder;

  private MockMvc mockMvc() {
    return webAppContextSetup(webApplicationContext).apply(springSecurity()).build();
  }

  @Test
  void preflight_firstAllowedOrigin_receivesCorsHeaders() throws Exception {
    mockMvc()
        .perform(
            options("/api/movies")
                .header("Origin", "http://localhost:3000")
                .header("Access-Control-Request-Method", HttpMethod.GET.name()))
        .andExpect(status().isOk())
        .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:3000"));
  }

  @Test
  void preflight_secondAllowedOrigin_receivesCorsHeaders() throws Exception {
    mockMvc()
        .perform(
            options("/api/movies")
                .header("Origin", "http://localhost:4000")
                .header("Access-Control-Request-Method", HttpMethod.GET.name()))
        .andExpect(status().isOk())
        .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:4000"));
  }
}
