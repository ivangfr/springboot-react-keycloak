package com.ivanfranchin.moviesapi.userextra;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoMoreInteractions;
import static org.mockito.Mockito.when;

import com.ivanfranchin.moviesapi.userextra.exception.UserExtraNotFoundException;
import com.ivanfranchin.moviesapi.userextra.model.UserExtra;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.junit.jupiter.SpringExtension;

@ExtendWith(SpringExtension.class)
@Import(UserExtraService.class)
class UserExtraServiceTests {

  @MockitoBean UserExtraRepository userExtraRepository;

  @Autowired UserExtraService userExtraService;

  @Test
  void validateAndGetUserExtra_found_returnsUserExtra() {
    UserExtra userExtra = newUserExtra("alice", "avatar1");
    when(userExtraRepository.findById("alice")).thenReturn(Optional.of(userExtra));

    UserExtra result = userExtraService.validateAndGetUserExtra("alice");

    assertThat(result).isEqualTo(userExtra);
    verify(userExtraRepository).findById("alice");
    verifyNoMoreInteractions(userExtraRepository);
  }

  @Test
  void validateAndGetUserExtra_notFound_throwsUserExtraNotFoundException() {
    when(userExtraRepository.findById("ghost")).thenReturn(Optional.empty());

    assertThatThrownBy(() -> userExtraService.validateAndGetUserExtra("ghost"))
        .isInstanceOf(UserExtraNotFoundException.class)
        .hasMessageContaining("ghost");
    verify(userExtraRepository).findById("ghost");
    verifyNoMoreInteractions(userExtraRepository);
  }

  @Test
  void getUserExtra_delegatesToRepository() {
    UserExtra userExtra = newUserExtra("alice", "avatar1");
    when(userExtraRepository.findById("alice")).thenReturn(Optional.of(userExtra));

    Optional<UserExtra> result = userExtraService.getUserExtra("alice");

    assertThat(result).isPresent().contains(userExtra);
    verify(userExtraRepository).findById("alice");
    verifyNoMoreInteractions(userExtraRepository);
  }

  @Test
  void saveUserExtra_delegatesToRepository() {
    UserExtra userExtra = newUserExtra("alice", "avatar1");
    when(userExtraRepository.save(userExtra)).thenReturn(userExtra);

    UserExtra result = userExtraService.saveUserExtra(userExtra);

    assertThat(result).isEqualTo(userExtra);
    verify(userExtraRepository).save(userExtra);
    verifyNoMoreInteractions(userExtraRepository);
  }

  private UserExtra newUserExtra(String username, String avatar) {
    UserExtra userExtra = new UserExtra(username);
    userExtra.setAvatar(avatar);
    return userExtra;
  }
}
