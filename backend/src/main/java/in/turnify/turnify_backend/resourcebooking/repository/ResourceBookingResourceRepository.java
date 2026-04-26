package in.turnify.turnify_backend.resourcebooking.repository;

import in.turnify.turnify_backend.resourcebooking.model.ResourceBookingResource;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ResourceBookingResourceRepository extends JpaRepository<ResourceBookingResource, UUID> {
    List<ResourceBookingResource> findByBusinessIdAndIsActiveTrueOrderByNameAsc(UUID businessId);
    List<ResourceBookingResource> findByBusinessIdOrderByNameAsc(UUID businessId);
}
