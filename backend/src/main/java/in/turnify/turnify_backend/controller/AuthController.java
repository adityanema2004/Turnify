package in.turnify.turnify_backend.controller;

import in.turnify.turnify_backend.dto.AuthRequest;
import in.turnify.turnify_backend.dto.AuthResponse;
import in.turnify.turnify_backend.dto.StaffUserRequest;
import in.turnify.turnify_backend.dto.StaffUserResponse;
import in.turnify.turnify_backend.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public AuthResponse register(@RequestBody AuthRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@RequestBody AuthRequest request) {
        return authService.login(request);
    }

    @PostMapping("/staff")
    public StaffUserResponse createStaff(@RequestBody StaffUserRequest request) {
        return authService.createStaffUser(request);
    }

    @GetMapping("/staff")
    public List<StaffUserResponse> getStaffUsers() {
        return authService.getStaffUsers();
    }
}
