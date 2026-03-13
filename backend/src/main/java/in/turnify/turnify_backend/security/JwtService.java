    package in.turnify.turnify_backend.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Service
public class JwtService {

    @org.springframework.beans.factory.annotation.Value("${jwt.secret}")
    private String secret;

    private SecretKey key;

    @jakarta.annotation.PostConstruct
    public void init() {
        if (secret == null || secret.isBlank() || secret.length() < 32) {
            throw new IllegalStateException(
                "JWT secret must be set via 'jwt.secret' property and be at least 32 characters long"
            );
        }
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    private static final long JWT_EXPIRATION = 1000 * 60 * 60 * 24; // 24 hours

    /* =========================
       GENERATE TOKEN
    ========================= */
    public String generateToken(String email, String role) {

        return Jwts.builder()
                .setSubject(email)
                .claim("role", role)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + JWT_EXPIRATION))
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    /* =========================
       EXTRACT EMAIL
    ========================= */
    public String extractUsername(String token) {
        return extractAllClaims(token).getSubject();
    }

    /* =========================
       EXTRACT ROLE
    ========================= */
    public String extractRole(String token) {
        return extractAllClaims(token).get("role", String.class);
    }

    /* =========================
       VALIDATE TOKEN
    ========================= */
    public boolean isTokenValid(String token) {
        try {
            Claims claims = extractAllClaims(token);
            return !claims.getExpiration().before(new Date());
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    /* =========================
       EXTRACT CLAIMS SAFELY
    ========================= */
    private Claims extractAllClaims(String token) {

        return Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }
}