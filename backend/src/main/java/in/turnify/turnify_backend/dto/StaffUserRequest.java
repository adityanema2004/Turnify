package in.turnify.turnify_backend.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class StaffUserRequest {
    private String name;
    private String email;
    private String password;
}
