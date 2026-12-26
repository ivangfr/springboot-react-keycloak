package com.ivanfranchin.moviesapi.movie.dto;

import static org.assertj.core.api.Assertions.assertThat;

import com.ivanfranchin.moviesapi.movie.model.Movie;
import org.junit.jupiter.api.Test;

class CreateMovieRequestTests {

  @Test
  void toDomain_mapsFields() {
    CreateMovieRequest request =
        new CreateMovieRequest("tt123", "Some Movie", "Director", "2020", "poster");

    Movie movie = request.toDomain();

    assertThat(movie.getImdbId()).isEqualTo("tt123");
    assertThat(movie.getTitle()).isEqualTo("Some Movie");
    assertThat(movie.getDirector()).isEqualTo("Director");
    assertThat(movie.getYear()).isEqualTo("2020");
    assertThat(movie.getPoster()).isEqualTo("poster");
    assertThat(movie.getComments()).isEmpty();
  }
}
