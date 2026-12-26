package com.ivanfranchin.moviesapi.movie.dto;

import static org.assertj.core.api.Assertions.assertThat;

import com.ivanfranchin.moviesapi.movie.model.Movie;
import org.junit.jupiter.api.Test;

class UpdateMovieRequestTests {

  @Test
  void update_nonNullFields_areApplied() {
    Movie movie = newMovie();
    UpdateMovieRequest request =
        new UpdateMovieRequest("New Title", "New Director", "2021", "new-poster");

    request.update(movie);

    assertThat(movie.getTitle()).isEqualTo("New Title");
    assertThat(movie.getDirector()).isEqualTo("New Director");
    assertThat(movie.getYear()).isEqualTo("2021");
    assertThat(movie.getPoster()).isEqualTo("new-poster");
  }

  @Test
  void update_nullFields_areIgnored() {
    Movie movie = newMovie();
    UpdateMovieRequest request = new UpdateMovieRequest(null, "New Director", null, null);

    request.update(movie);

    assertThat(movie.getTitle()).isEqualTo("Some Movie");
    assertThat(movie.getDirector()).isEqualTo("New Director");
    assertThat(movie.getYear()).isEqualTo("2020");
    assertThat(movie.getPoster()).isEqualTo("poster");
  }

  private Movie newMovie() {
    Movie movie = new Movie();
    movie.setImdbId("tt123");
    movie.setTitle("Some Movie");
    movie.setDirector("Director");
    movie.setYear("2020");
    movie.setPoster("poster");
    return movie;
  }
}
