package com.ivanfranchin.moviesapi.movie;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoMoreInteractions;
import static org.mockito.Mockito.when;

import com.ivanfranchin.moviesapi.movie.exception.MovieNotFoundException;
import com.ivanfranchin.moviesapi.movie.model.Movie;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.junit.jupiter.SpringExtension;

@ExtendWith(SpringExtension.class)
@Import(MovieService.class)
class MovieServiceTests {

  @MockitoBean MovieRepository movieRepository;

  @Autowired MovieService movieService;

  @Test
  void getMovies_returnsAllMovies() {
    List<Movie> movies = List.of(newMovie("tt111", "Alpha"), newMovie("tt222", "Beta"));
    when(movieRepository.findAll()).thenReturn(movies);

    List<Movie> result = movieService.getMovies();

    assertThat(result).isEqualTo(movies);
    verify(movieRepository).findAll();
    verifyNoMoreInteractions(movieRepository);
  }

  @Test
  void validateAndGetMovie_found_returnsMovie() {
    Movie movie = newMovie("tt123", "Some Movie");
    when(movieRepository.findById("tt123")).thenReturn(Optional.of(movie));

    Movie result = movieService.validateAndGetMovie("tt123");

    assertThat(result).isEqualTo(movie);
    verify(movieRepository).findById("tt123");
    verifyNoMoreInteractions(movieRepository);
  }

  @Test
  void validateAndGetMovie_notFound_throwsMovieNotFoundException() {
    when(movieRepository.findById("tt000")).thenReturn(Optional.empty());

    assertThatThrownBy(() -> movieService.validateAndGetMovie("tt000"))
        .isInstanceOf(MovieNotFoundException.class)
        .hasMessageContaining("tt000");
    verify(movieRepository).findById("tt000");
    verifyNoMoreInteractions(movieRepository);
  }

  @Test
  void saveMovie_delegatesToRepository() {
    Movie movie = newMovie("tt123", "Some Movie");
    when(movieRepository.save(movie)).thenReturn(movie);

    Movie result = movieService.saveMovie(movie);

    assertThat(result).isEqualTo(movie);
    verify(movieRepository).save(movie);
    verifyNoMoreInteractions(movieRepository);
  }

  @Test
  void deleteMovie_delegatesToRepository() {
    Movie movie = newMovie("tt123", "Some Movie");

    movieService.deleteMovie(movie);

    verify(movieRepository).delete(movie);
    verifyNoMoreInteractions(movieRepository);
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
