package in.turnify.turnify_backend.security;

import in.turnify.turnify_backend.model.User;
import in.turnify.turnify_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class SecurityUtils {

    private final UserRepository userRepository;

    public User getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()) {
            throw new AccessDeniedException("User not authenticated");
        }

        // ✅ Cast directly — the filter already set a User object as principal
        Object principal = authentication.getPrincipal();

        if (principal instanceof User user) {
            return user;
        }

        // Fallback: look up by email string if principal is a String
        if (principal instanceof String email) {
            return userRepository.findByEmail(email)
                    .orElseThrow(() -> new AccessDeniedException("User not found"));
        }

        throw new AccessDeniedException("Unknown principal type: " + principal.getClass());
    }
}
