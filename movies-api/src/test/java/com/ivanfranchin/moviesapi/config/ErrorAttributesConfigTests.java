package com.ivanfranchin.moviesapi.config;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.servlet.RequestDispatcher;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.boot.web.error.ErrorAttributeOptions;
import org.springframework.boot.webmvc.error.ErrorAttributes;
import org.springframework.context.MessageSourceResolvable;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.validation.BeanPropertyBindingResult;
import org.springframework.validation.BindException;
import org.springframework.validation.FieldError;
import org.springframework.web.context.request.ServletWebRequest;

class ErrorAttributesConfigTests {

  private final ErrorAttributes errorAttributes = new ErrorAttributesConfig().errorAttributes();

  @Test
  void getErrorAttributes_includesMessageAndBindingErrors() {
    MockHttpServletRequest request = new MockHttpServletRequest();
    request.setAttribute(RequestDispatcher.ERROR_STATUS_CODE, 400);
    request.setAttribute(RequestDispatcher.ERROR_REQUEST_URI, "/api/movies");

    BeanPropertyBindingResult bindingResult =
        new BeanPropertyBindingResult(new Object(), "createMovieRequest");
    bindingResult.addError(
        new FieldError("createMovieRequest", "title", "", false, null, null, "must not be blank"));
    request.setAttribute(RequestDispatcher.ERROR_EXCEPTION, new BindException(bindingResult));

    Map<String, Object> attributes =
        errorAttributes.getErrorAttributes(
            new ServletWebRequest(request), ErrorAttributeOptions.defaults());

    assertThat(attributes.get("message"))
        .isEqualTo("Validation failed for object='createMovieRequest'. Error count: 1");
    assertThat(attributes.get("errors")).isInstanceOf(List.class);

    List<?> errors = (List<?>) attributes.get("errors");
    assertThat(errors).hasSize(1);
    assertThat(errors.get(0)).isInstanceOf(MessageSourceResolvable.class);
    assertThat(((MessageSourceResolvable) errors.get(0)).getDefaultMessage())
        .isEqualTo("must not be blank");
  }
}
