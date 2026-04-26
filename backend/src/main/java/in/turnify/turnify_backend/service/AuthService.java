package in.turnify.turnify_backend.service;

import in.turnify.turnify_backend.dto.AuthRequest;
import in.turnify.turnify_backend.dto.AuthResponse;
import in.turnify.turnify_backend.dto.StaffUserRequest;
import in.turnify.turnify_backend.dto.StaffUserResponse;
import in.turnify.turnify_backend.exception.InvalidCredentialsException;
import in.turnify.turnify_backend.model.Business;
import in.turnify.turnify_backend.model.Role;
import in.turnify.turnify_backend.model.User;
import in.turnify.turnify_backend.repository.UserRepository;
import in.turnify.turnify_backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final BusinessService businessService;
    private final PasswordEncoder passwordEncoder;

    public AuthResponse register(AuthRequest request) {

        validateName(request.getName());
        validateEmail(request.getEmail());
        validatePassword(request.getPassword());

        String normalizedEmail = request.getEmail().trim().toLowerCase();

        if (userRepository.findByEmail(normalizedEmail).isPresent()) {
            throw new RuntimeException("Email already registered");
        }

        User user = User.builder()
                .name(request.getName().trim())
                .email(normalizedEmail)
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.BUSINESS_OWNER)
                .businessId(null)
                .build();

        userRepository.save(user);

        return buildAuthResponse(user);
    }

    public AuthResponse login(AuthRequest request) {

        String normalizedEmail = request.getEmail() == null
                ? null
                : request.getEmail().trim().toLowerCase();

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new RuntimeException("User Not Exist"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new InvalidCredentialsException("Invalid credentials");
        }

        return buildAuthResponse(user);
    }

    public StaffUserResponse createStaffUser(StaffUserRequest request) {

        Business business = businessService.getOwnedBusinessForCurrentUser();

        validateName(request.getName());
        validateEmail(request.getEmail());
        validatePassword(request.getPassword());

        String normalizedEmail = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new RuntimeException("Email already registered");
        }

        User user = User.builder()
                .name(request.getName().trim())
                .email(normalizedEmail)
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.STAFF)
                .businessId(business.getBusinessId())
                .build();

        userRepository.save(user);

        return mapStaffUser(user);
    }

    public List<StaffUserResponse> getStaffUsers() {
        Business business = businessService.getOwnedBusinessForCurrentUser();

        return userRepository.findByBusinessIdAndRoleOrderByCreatedAtAsc(
                business.getBusinessId(),
                Role.STAFF
        ).stream().map(this::mapStaffUser).toList();
    }

    private AuthResponse buildAuthResponse(User user) {
        String token = jwtService.generateToken(user.getEmail(), user.getRole().name());

        return AuthResponse.builder()
                .token(token)
                .email(user.getEmail())
                .name(user.getName())
                .role(user.getRole().name())
                .businessId(user.getBusinessId())
                .build();
    }

    private StaffUserResponse mapStaffUser(User user) {
        return StaffUserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .businessId(user.getBusinessId())
                .build();
    }

    private void validateName(String name) {
        if (name == null || name.isBlank()) {
            throw new RuntimeException("Name is required");
        }
    }

    private void validateEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new RuntimeException("Email is required");
        }

        if (!email.matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$")) {
            throw new RuntimeException("Invalid email format");
        }
    }

    private void validatePassword(String password) {
        if (password == null || password.length() < 8) {
            throw new RuntimeException("Password must be at least 8 characters");
        }
    }
}
