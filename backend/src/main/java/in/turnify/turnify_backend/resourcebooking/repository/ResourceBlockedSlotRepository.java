package in.turnify.turnify_backend.resourcebooking.repository;

import in.turnify.turnify_backend.resourcebooking.model.ResourceBlockedSlot;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface ResourceBlockedSlotRepository extends JpaRepository<ResourceBlockedSlot, UUID> {
    List<ResourceBlockedSlot> findByResourceIdAndBlockedDateOrderByStartTimeAsc(UUID resourceId, LocalDate blockedDate);
}
