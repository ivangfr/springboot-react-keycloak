package com.ivanfranchin.moviesapi.movie;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.ivanfranchin.moviesapi.movie.dto.AddCommentRequest;
import com.ivanfranchin.moviesapi.movie.dto.CreateMovieRequest;
import com.ivanfranchin.moviesapi.movie.dto.UpdateMovieRequest;
import com.ivanfranchin.moviesapi.movie.exception.MovieNotFoundException;
import com.ivanfranchin.moviesapi.movie.mapper.MovieDtoMapper;
import com.ivanfranchin.moviesapi.movie.model.Movie;
import com.ivanfranchin.moviesapi.security.JwtAuthConverter;
import com.ivanfranchin.moviesapi.security.SecurityConfig;
import com.ivanfranchin.moviesapi.userextra.UserExtraService;
import java.util.List;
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

@WebMvcTest(MoviesController.class)
@Import({SecurityConfig.class, MovieDtoMapper.class})
class MoviesControllerTests {

  @Autowired MockMvc mockMvc;

  @Autowired JsonMapper jsonMapper;

  @MockitoBean MovieService movieService;

  @MockitoBean UserExtraService userExtraService;

  @MockitoBean JwtAuthConverter jwtAuthConverter;

  @MockitoBean JwtDecoder jwtDecoder;

  @Test
  void getMovies_noAuth_returns200() throws Exception {
    when(movieService.getMovies()).thenReturn(List.of(newMovie("tt111", "Alpha")));

    mockMvc
        .perform(get("/api/movies"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.length()").value(1))
        .andExpect(jsonPath("$[0].imdbId").value("tt111"))
        .andExpect(jsonPath("$[0].title").value("Alpha"));
  }

  @Test
  void getMovies_empty_returns200() throws Exception {
    when(movieService.getMovies()).thenReturn(List.of());

    mockMvc
        .perform(get("/api/movies"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.length()").value(0));
  }

  @Test
  void getMovie_noAuth_returns200() throws Exception {
    when(movieService.validateAndGetMovie("tt111")).thenReturn(newMovie("tt111", "Alpha"));

    mockMvc
        .perform(get("/api/movies/tt111"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.imdbId").value("tt111"))
        .andExpect(jsonPath("$.title").value("Alpha"));
  }

  @Test
  void getMovie_notFound_returns404() throws Exception {
    when(movieService.validateAndGetMovie("tt000")).thenThrow(new MovieNotFoundException("tt000"));

    mockMvc.perform(get("/api/movies/tt000")).andExpect(status().isNotFound());
  }

  @Test
  void createMovie_asAdmin_returns201() throws Exception {
    when(movieService.saveMovie(any(Movie.class)))
        .thenAnswer(invocation -> invocation.getArgument(0));

    CreateMovieRequest request =
        new CreateMovieRequest("tt123", "New Movie", "Director", "2021", "poster");

    mockMvc
        .perform(
            post("/api/movies")
                .with(admin())
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonMapper.writeValueAsString(request)))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.imdbId").value("tt123"))
        .andExpect(jsonPath("$.title").value("New Movie"));
  }

  @Test
  void createMovie_asUser_returns403() throws Exception {
    CreateMovieRequest request =
        new CreateMovieRequest("tt123", "New Movie", "Director", "2021", "poster");

    mockMvc
        .perform(
            post("/api/movies")
                .with(user())
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonMapper.writeValueAsString(request)))
        .andExpect(status().isForbidden());
  }

  @Test
  void createMovie_unauthenticated_returns401() throws Exception {
    CreateMovieRequest request =
        new CreateMovieRequest("tt123", "New Movie", "Director", "2021", "poster");

    mockMvc
        .perform(
            post("/api/movies")
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonMapper.writeValueAsString(request)))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void createMovie_blankFields_returns400() throws Exception {
    CreateMovieRequest request = new CreateMovieRequest("", "", "", "", "poster");

    mockMvc
        .perform(
            post("/api/movies")
                .with(admin())
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonMapper.writeValueAsString(request)))
        .andExpect(status().isBadRequest());
  }

  @Test
  void updateMovie_asAdmin_returns200() throws Exception {
    Movie movie = newMovie("tt123", "Old Title");
    when(movieService.validateAndGetMovie("tt123")).thenReturn(movie);
    when(movieService.saveMovie(any(Movie.class)))
        .thenAnswer(invocation -> invocation.getArgument(0));

    UpdateMovieRequest request = new UpdateMovieRequest("New Title", null, null, null);

    mockMvc
        .perform(
            put("/api/movies/tt123")
                .with(admin())
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonMapper.writeValueAsString(request)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.title").value("New Title"));
  }

  @Test
  void updateMovie_asUser_returns403() throws Exception {
    UpdateMovieRequest request = new UpdateMovieRequest("New Title", null, null, null);

    mockMvc
        .perform(
            put("/api/movies/tt123")
                .with(user())
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonMapper.writeValueAsString(request)))
        .andExpect(status().isForbidden());
  }

  @Test
  void updateMovie_unauthenticated_returns401() throws Exception {
    UpdateMovieRequest request = new UpdateMovieRequest("New Title", null, null, null);

    mockMvc
        .perform(
            put("/api/movies/tt123")
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonMapper.writeValueAsString(request)))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void updateMovie_notFound_returns404() throws Exception {
    when(movieService.validateAndGetMovie("tt000")).thenThrow(new MovieNotFoundException("tt000"));

    UpdateMovieRequest request = new UpdateMovieRequest("New Title", null, null, null);

    mockMvc
        .perform(
            put("/api/movies/tt000")
                .with(admin())
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonMapper.writeValueAsString(request)))
        .andExpect(status().isNotFound());
  }

  @Test
  void deleteMovie_asAdmin_returns204() throws Exception {
    Movie movie = newMovie("tt123", "Some Movie");
    when(movieService.validateAndGetMovie("tt123")).thenReturn(movie);

    mockMvc
        .perform(delete("/api/movies/tt123").with(admin()))
        .andExpect(status().isNoContent())
        .andExpect(content().string(""));

    verify(movieService).deleteMovie(movie);
  }

  @Test
  void deleteMovie_asUser_returns403() throws Exception {
    mockMvc.perform(delete("/api/movies/tt123").with(user())).andExpect(status().isForbidden());
  }

  @Test
  void deleteMovie_unauthenticated_returns401() throws Exception {
    mockMvc.perform(delete("/api/movies/tt123")).andExpect(status().isUnauthorized());
  }

  @Test
  void deleteMovie_notFound_returns404() throws Exception {
    when(movieService.validateAndGetMovie("tt000")).thenThrow(new MovieNotFoundException("tt000"));

    mockMvc.perform(delete("/api/movies/tt000").with(admin())).andExpect(status().isNotFound());
  }

  @Test
  void addMovieComment_asUser_returns201() throws Exception {
    Movie movie = newMovie("tt123", "Some Movie");
    when(movieService.validateAndGetMovie("tt123")).thenReturn(movie);
    when(movieService.saveMovie(any(Movie.class)))
        .thenAnswer(invocation -> invocation.getArgument(0));

    AddCommentRequest request = new AddCommentRequest("Very good!");

    mockMvc
        .perform(
            post("/api/movies/tt123/comments")
                .with(user())
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonMapper.writeValueAsString(request)))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.comments.length()").value(1))
        .andExpect(jsonPath("$.comments[0].username").value("alice"))
        .andExpect(jsonPath("$.comments[0].text").value("Very good!"));
  }

  @Test
  void addMovieComment_asAdmin_returns201() throws Exception {
    Movie movie = newMovie("tt123", "Some Movie");
    when(movieService.validateAndGetMovie("tt123")).thenReturn(movie);
    when(movieService.saveMovie(any(Movie.class)))
        .thenAnswer(invocation -> invocation.getArgument(0));

    AddCommentRequest request = new AddCommentRequest("Nice");

    mockMvc
        .perform(
            post("/api/movies/tt123/comments")
                .with(admin())
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonMapper.writeValueAsString(request)))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.comments[0].username").value("admin"));
  }

  @Test
  void addMovieComment_unauthenticated_returns401() throws Exception {
    AddCommentRequest request = new AddCommentRequest("Very good!");

    mockMvc
        .perform(
            post("/api/movies/tt123/comments")
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonMapper.writeValueAsString(request)))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void addMovieComment_blankText_returns400() throws Exception {
    AddCommentRequest request = new AddCommentRequest("");

    mockMvc
        .perform(
            post("/api/movies/tt123/comments")
                .with(user())
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonMapper.writeValueAsString(request)))
        .andExpect(status().isBadRequest());
  }

  @Test
  void addMovieComment_notFound_returns404() throws Exception {
    when(movieService.validateAndGetMovie("tt000")).thenThrow(new MovieNotFoundException("tt000"));

    AddCommentRequest request = new AddCommentRequest("Very good!");

    mockMvc
        .perform(
            post("/api/movies/tt000/comments")
                .with(user())
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonMapper.writeValueAsString(request)))
        .andExpect(status().isNotFound());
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

  private Movie newMovie(String imdbId, String title) {
    Movie movie = new Movie();
    movie.setImdbId(imdbId);
    movie.setTitle(title);
    movie.setDirector("Director");
    movie.setYear("2020");
    movie.setPoster("poster");
    return movie;
  }
}
