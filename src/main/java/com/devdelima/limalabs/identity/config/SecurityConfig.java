package com.devdelima.limalabs.identity.config;

import com.devdelima.limalabs.identity.model.Role;
import com.devdelima.limalabs.identity.model.User;
import com.devdelima.limalabs.identity.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.www.BasicAuthenticationEntryPoint;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public UserDetailsService userDetailsService(UserRepository repository) {
        return username -> repository.findByUsername(username)
                .map(user -> org.springframework.security.core.userdetails.User
                        .withUsername(user.getUsername())
                        .password(user.getPasswordHash())
                        .roles(user.getRole().name())
                        .build())
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.ignoringRequestMatchers("/api/**"))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/actuator/health").permitAll()
                        .anyRequest().authenticated())
                .exceptionHandling(ex -> ex
                        .defaultAuthenticationEntryPointFor(
                                new BasicAuthenticationEntryPoint(),
                                PathPatternRequestMatcher.withDefaults().matcher("/api/**")))
                .httpBasic(basic -> {})
                .formLogin(form -> form.permitAll())
                .logout(logout -> logout.permitAll());
        return http.build();
    }

    @Bean
    public CommandLineRunner createCeo(UserRepository repository,
                                       PasswordEncoder encoder,
                                       @Value("${CEO_USERNAME:ceo}") String username,
                                       @Value("${CEO_PASSWORD:}") String password) {
        return args -> {
            if (password.isBlank()) {
                throw new IllegalStateException("CEO_PASSWORD environment variable is required");
            }
            if (!repository.existsByUsername(username)) {
                repository.save(new User(username, encoder.encode(password), Role.CEO));
            }
        };
    }
}