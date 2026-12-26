package com.ivanfranchin.moviesapi.security;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.oauth2.jwt.Jwt;

class JwtAuthConverterTests {

  private JwtAuthConverter converterWithPrincipalAttribute() {
    JwtAuthConverterProperties properties = new JwtAuthConverterProperties();
    properties.setResourceId("movies-app");
    properties.setPrincipalAttribute("preferred_username");
    return new JwtAuthConverter(properties);
  }

  @Test
  void convert_addsResourceRolesAndScopeAuthorities() {
    Jwt jwt =
        jwtBuilder()
            .claim("preferred_username", "alice")
            .claim("scope", "profile email")
            .claim(
                "resource_access",
                Map.of("movies-app", Map.of("roles", List.of("MOVIES_ADMIN", "MOVIES_USER"))))
            .build();

    AbstractAuthenticationToken token = converterWithPrincipalAttribute().convert(jwt);

    assertThat(token.getName()).isEqualTo("alice");
    assertThat(token.getAuthorities())
        .extracting("authority")
        .contains("ROLE_MOVIES_ADMIN", "ROLE_MOVIES_USER", "SCOPE_profile", "SCOPE_email");
  }

  @Test
  void convert_withoutPrincipalAttribute_usesSubject() {
    JwtAuthConverterProperties properties = new JwtAuthConverterProperties();
    properties.setResourceId("movies-app");
    JwtAuthConverter converter = new JwtAuthConverter(properties);
    Jwt jwt = jwtBuilder().subject("subject-id").claim("preferred_username", "alice").build();

    AbstractAuthenticationToken token = converter.convert(jwt);

    assertThat(token.getName()).isEqualTo("subject-id");
  }

  @Test
  void convert_withoutResourceAccess_hasNoResourceRoles() {
    Jwt jwt = jwtBuilder().claim("scope", "profile").build();

    AbstractAuthenticationToken token = converterWithPrincipalAttribute().convert(jwt);

    assertThat(token.getAuthorities()).extracting("authority").containsExactly("SCOPE_profile");
  }

  @Test
  void convert_withDifferentResourceId_hasNoResourceRoles() {
    Jwt jwt =
        jwtBuilder()
            .claim(
                "resource_access", Map.of("another-app", Map.of("roles", List.of("MOVIES_ADMIN"))))
            .build();

    AbstractAuthenticationToken token = converterWithPrincipalAttribute().convert(jwt);

    assertThat(token.getAuthorities()).extracting("authority").doesNotContain("ROLE_MOVIES_ADMIN");
  }

  private Jwt.Builder jwtBuilder() {
    return Jwt.withTokenValue("token")
        .header("alg", "none")
        .subject("sub")
        .claim("preferred_username", "alice");
  }
}
