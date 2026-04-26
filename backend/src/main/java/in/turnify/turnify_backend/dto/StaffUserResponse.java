package in.turnify.turnify_backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
public class StaffUserResponse {
    private UUID id;
    private String name;
    private String email;
    private String role;
    private UUID businessId;
}
