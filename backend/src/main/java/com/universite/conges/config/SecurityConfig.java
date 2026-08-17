package com.universite.conges.config;

import com.universite.conges.security.JwtAuthFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // Public endpoints
                .requestMatchers(HttpMethod.POST, "/api/auth/login").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/auth/forgot-password").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/auth/reset-password").permitAll()
                .requestMatchers("/h2-console/**").permitAll()

                // Employee/Teacher endpoints — PERSONNEL or ENSEIGNANT
                .requestMatchers("/api/profil/**").hasAnyRole("PERSONNEL", "ENSEIGNANT", "RH", "ADMIN")
                .requestMatchers("/api/demandes/utilisateur/**").hasAnyRole("PERSONNEL", "ENSEIGNANT", "RH", "ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/demandes").hasAnyRole("PERSONNEL", "ENSEIGNANT", "RH", "ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/demandes/*/annuler").hasAnyRole("PERSONNEL", "ENSEIGNANT", "RH", "ADMIN")
                .requestMatchers("/api/soldes/**").hasAnyRole("PERSONNEL", "ENSEIGNANT", "RH", "ADMIN")
                .requestMatchers("/api/notifications/**").hasAnyRole("PERSONNEL", "ENSEIGNANT", "RH", "ADMIN")

                // RH endpoints
                .requestMatchers("/api/rh/**").hasAnyRole("RH", "ADMIN")

                // Admin endpoints
                .requestMatchers("/api/admin/**").hasRole("ADMIN")

                // Everything else requires authentication
                .anyRequest().authenticated()
            )
            .headers(h -> h.frameOptions(fo -> fo.sameOrigin())) // allow H2 console iframes
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
