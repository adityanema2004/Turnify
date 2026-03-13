package in.turnify.turnify_backend.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Builder
public class AuthResponse {
    private String token;
    private String email;
    private String name;
    private String role;
}
