package com.ivanfranchin.moviesapi.movie.model;

import static org.assertj.core.api.Assertions.assertThat;

import com.ivanfranchin.moviesapi.movie.dto.CreateMovieRequest;
import com.ivanfranchin.moviesapi.userextra.dto.UpdateMovieRequest;
import org.junit.jupiter.api.Test;

class MovieMappingTest {

  @Test
  void from_createMovieRequest_mapsFields() {
    CreateMovieRequest request =
        new CreateMovieRequest("tt123", "Some Movie", "Director", "2020", "poster");

    Movie movie = Movie.from(request);

    assertThat(movie.getImdbId()).isEqualTo("tt123");
    assertThat(movie.getTitle()).isEqualTo("Some Movie");
    assertThat(movie.getDirector()).isEqualTo("Director");
    assertThat(movie.getYear()).isEqualTo("2020");
    assertThat(movie.getPoster()).isEqualTo("poster");
    assertThat(movie.getComments()).isEmpty();
  }

  @Test
  void updateFrom_nonNullFields_areApplied() {
    Movie movie = newMovie();
    UpdateMovieRequest request =
        new UpdateMovieRequest("New Title", "New Director", "2021", "new-poster");

    Movie.updateFrom(request, movie);

    assertThat(movie.getTitle()).isEqualTo("New Title");
    assertThat(movie.getDirector()).isEqualTo("New Director");
    assertThat(movie.getYear()).isEqualTo("2021");
    assertThat(movie.getPoster()).isEqualTo("new-poster");
  }

  @Test
  void updateFrom_nullFields_areIgnored() {
    Movie movie = newMovie();
    UpdateMovieRequest request = new UpdateMovieRequest(null, "New Director", null, null);

    Movie.updateFrom(request, movie);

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
