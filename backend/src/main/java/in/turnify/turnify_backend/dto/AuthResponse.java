package in.turnify.turnify_backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
public class AuthResponse {
    private String token;
    private String email;
    private String name;
    private String role;
    private UUID businessId;
}
