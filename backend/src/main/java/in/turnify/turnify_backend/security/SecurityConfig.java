package in.turnify.turnify_backend.security;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;
@Configuration
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;

    @org.springframework.beans.factory.annotation.Value("${cors.allowed-origins:http://localhost:5173}")
    private String allowedOrigins;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
                .csrf(csrf -> csrf.disable())
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )
                .authorizeHttpRequests(auth -> auth

                        /* =========================
                           PUBLIC ENDPOINTS
                        ========================= */

                        // Auth
                        .requestMatchers(HttpMethod.POST, "/api/auth/register", "/api/auth/login").permitAll()

                        // Public business info
                        .requestMatchers("/api/businesses/public/**").permitAll()

                        // Public services list (customer needs this)
                        .requestMatchers(HttpMethod.GET, "/api/services/business/**").permitAll()

                        // Customer creation (POST only) and individual lookup
                        .requestMatchers(HttpMethod.POST, "/api/customers").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/customers/*").permitAll()

                        // Public queue join flow
                        .requestMatchers(HttpMethod.GET, "/api/queues/business/*/today/public").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/queues/business/*/public").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/queues/*/join").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/queues/queue-items/*").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/resource-booking/business/*/resources").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/resource-booking/resources/*/slots").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/resource-booking/bookings/lock").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/resource-booking/bookings/*/confirm").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/resource-booking/bookings/*").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/resource-booking/bookings/*/cancel").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/resource-booking/customers/*/bookings").permitAll()

                        /* =========================
                           OWNER + STAFF ENDPOINTS
                        ========================= */

                        .requestMatchers(HttpMethod.GET, "/api/businesses/me").hasAnyRole("BUSINESS_OWNER", "STAFF")
                        .requestMatchers(HttpMethod.GET, "/api/businesses/*").hasAnyRole("BUSINESS_OWNER", "STAFF")
                        .requestMatchers(HttpMethod.GET, "/api/resources/business/**").hasAnyRole("BUSINESS_OWNER", "STAFF")
                        .requestMatchers(HttpMethod.GET, "/api/resources/*/available").hasAnyRole("BUSINESS_OWNER", "STAFF")
                        .requestMatchers(HttpMethod.PATCH, "/api/resources/*/available").hasAnyRole("BUSINESS_OWNER", "STAFF")
                        .requestMatchers(HttpMethod.POST, "/api/queues/business/*/today").hasAnyRole("BUSINESS_OWNER", "STAFF")
                        .requestMatchers(HttpMethod.POST, "/api/queues/business/*").hasAnyRole("BUSINESS_OWNER", "STAFF")
                        .requestMatchers(HttpMethod.GET, "/api/queues/*/items").hasAnyRole("BUSINESS_OWNER", "STAFF")
                        .requestMatchers(HttpMethod.POST, "/api/queues/*/serve-next").hasAnyRole("BUSINESS_OWNER", "STAFF")
                        .requestMatchers(HttpMethod.PUT, "/api/queue-items/*/complete").hasAnyRole("BUSINESS_OWNER", "STAFF")
                        .requestMatchers(HttpMethod.GET, "/api/queue-items/*").hasAnyRole("BUSINESS_OWNER", "STAFF")
                        .requestMatchers(HttpMethod.GET, "/api/v1/resource-booking/resources/*/bookings").hasAnyRole("BUSINESS_OWNER", "STAFF")
                        .requestMatchers(HttpMethod.GET, "/api/v1/resource-booking/business/*/dashboard").hasAnyRole("BUSINESS_OWNER", "STAFF")
                        .requestMatchers(HttpMethod.GET, "/api/v1/resource-booking/owner/business/*/resources").hasAnyRole("BUSINESS_OWNER", "STAFF")
                        .requestMatchers(HttpMethod.POST, "/api/v1/resource-booking/bookings/checkin").hasAnyRole("BUSINESS_OWNER", "STAFF")

                        /* =========================
                           OWNER-ONLY ENDPOINTS
                        ========================= */

                        .requestMatchers("/api/auth/staff/**").hasRole("BUSINESS_OWNER")
                        .requestMatchers("/api/history/**").hasRole("BUSINESS_OWNER")
                        .requestMatchers("/api/businesses/**").hasRole("BUSINESS_OWNER")
                        .requestMatchers("/api/services/**").hasRole("BUSINESS_OWNER")
                        .requestMatchers("/api/resources/**").hasRole("BUSINESS_OWNER")
                        .requestMatchers("/api/queues/**").hasRole("BUSINESS_OWNER")
                        .requestMatchers("/api/customers/**").hasRole("BUSINESS_OWNER")
                        .requestMatchers("/api/queue-items/**").hasRole("BUSINESS_OWNER")
                        .requestMatchers("/api/v1/resource-booking/resources/**").hasRole("BUSINESS_OWNER")

                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }


    // 🔥 Proper CORS Configuration
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(List.of(allowedOrigins.split(",")));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);

        return source;
    }
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
