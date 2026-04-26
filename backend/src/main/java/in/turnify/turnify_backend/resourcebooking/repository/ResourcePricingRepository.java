package in.turnify.turnify_backend.resourcebooking.repository;

import in.turnify.turnify_backend.resourcebooking.model.ResourcePricing;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface ResourcePricingRepository extends JpaRepository<ResourcePricing, UUID> {
    Optional<ResourcePricing> findByResourceId(UUID resourceId);
}
