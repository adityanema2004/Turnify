package in.turnify.turnify_backend.repository;

import in.turnify.turnify_backend.model.User;
import in.turnify.turnify_backend.model.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    List<User> findByBusinessIdAndRoleOrderByCreatedAtAsc(UUID businessId, Role role);
}
