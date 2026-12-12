package io.guitarflow.config;

import io.guitarflow.security.*;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AnonymousAuthenticationFilter;
import org.springframework.web.cors.*;

@Configuration
@SecurityScheme(name="firebaseBearer",type=SecuritySchemeType.HTTP,scheme="bearer",bearerFormat="Firebase ID token")
public class SecurityConfig {
    @Bean CorsConfigurationSource corsConfigurationSource(@Value("${app.origins}") String allowedOrigins) {
        var config = new CorsConfiguration();
        config.setAllowedOrigins(Arrays.stream(allowedOrigins.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList());
        config.setAllowedHeaders(List.of("*"));
        config.setAllowedMethods(List.of("GET","POST","PUT","DELETE","OPTIONS","HEAD","PATCH"));
        config.setAllowCredentials(true);
        var source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**",config);
        return source;
    }
    @Bean @Order(1) SecurityFilterChain accounts(HttpSecurity http, FirebaseVerifier verifier,
            @Value("${app.dev-bypass}") boolean bypass) throws Exception {
        return http.securityMatcher("/api/users/**","/api/versions/**","/api/songs/*/versions")
                .cors(c -> {}).csrf(c -> c.disable())
                .sessionManagement(c -> c.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .addFilterBefore(new BearerFilter(verifier,bypass),AnonymousAuthenticationFilter.class)
                .authorizeHttpRequests(c -> c.anyRequest().authenticated()).build();
    }
    @Bean SecurityFilterChain catalog(HttpSecurity http) throws Exception {
        return http.cors(c -> {}).csrf(c -> c.disable())
                .sessionManagement(c -> c.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(c -> c.anyRequest().permitAll()).build();
    }
}
