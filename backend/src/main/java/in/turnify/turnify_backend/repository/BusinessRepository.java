package in.turnify.turnify_backend.repository;

import in.turnify.turnify_backend.model.Business;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface BusinessRepository extends JpaRepository<Business, UUID> {
    List<Business> findByOwnerId(UUID ownerId);
    boolean existsByOwnerId(UUID ownerId);

}
