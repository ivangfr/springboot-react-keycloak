package com.ivanfranchin.moviesapi.movie.mapper;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

import com.ivanfranchin.moviesapi.movie.dto.MovieDto;
import com.ivanfranchin.moviesapi.movie.model.Movie;
import com.ivanfranchin.moviesapi.userextra.UserExtraService;
import com.ivanfranchin.moviesapi.userextra.model.UserExtra;
import java.time.Instant;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.junit.jupiter.SpringExtension;

@ExtendWith(SpringExtension.class)
@Import(MovieDtoMapper.class)
class MovieDtoMapperTests {

  @MockitoBean UserExtraService userExtraService;

  @Autowired MovieDtoMapper movieDtoMapper;

  @Test
  void toMovieDto_mapsMovieAndComments() {
    Instant timestamp = Instant.parse("2024-01-01T10:15:30Z");
    Movie movie = newMovie("tt123", "Some Movie");
    movie.getComments().add(new Movie.Comment("alice", "Very good!", timestamp));
    when(userExtraService.getUserExtra("alice"))
        .thenReturn(Optional.of(newUserExtra("alice", "avatar1")));

    MovieDto dto = movieDtoMapper.toMovieDto(movie);

    assertThat(dto.imdbId()).isEqualTo("tt123");
    assertThat(dto.title()).isEqualTo("Some Movie");
    assertThat(dto.director()).isEqualTo("Director");
    assertThat(dto.year()).isEqualTo("2020");
    assertThat(dto.poster()).isEqualTo("poster");
    assertThat(dto.comments()).hasSize(1);
    assertThat(dto.comments().get(0))
        .isEqualTo(new MovieDto.CommentDto("alice", "avatar1", "Very good!", timestamp));
  }

  @Test
  void toMovieDtoCommentDto_missingUserExtra_fallsBackToUsernameAsAvatar() {
    Instant timestamp = Instant.parse("2024-01-01T10:15:30Z");
    Movie.Comment comment = new Movie.Comment("bob", "Nice", timestamp);
    when(userExtraService.getUserExtra("bob")).thenReturn(Optional.empty());

    MovieDto.CommentDto dto = movieDtoMapper.toMovieDtoCommentDto(comment);

    assertThat(dto).isEqualTo(new MovieDto.CommentDto("bob", "bob", "Nice", timestamp));
  }

  @Test
  void toMovieDto_movieWithoutComments_returnsEmptyComments() {
    Movie movie = newMovie("tt123", "Some Movie");

    MovieDto dto = movieDtoMapper.toMovieDto(movie);

    assertThat(dto.comments()).isEmpty();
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

  private UserExtra newUserExtra(String username, String avatar) {
    UserExtra userExtra = new UserExtra(username);
    userExtra.setAvatar(avatar);
    return userExtra;
  }
}
