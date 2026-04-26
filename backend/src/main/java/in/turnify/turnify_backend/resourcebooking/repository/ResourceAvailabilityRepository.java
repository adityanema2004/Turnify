package in.turnify.turnify_backend.resourcebooking.repository;

import in.turnify.turnify_backend.resourcebooking.model.ResourceAvailability;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ResourceAvailabilityRepository extends JpaRepository<ResourceAvailability, UUID> {
    Optional<ResourceAvailability> findByResourceIdAndSpecificDate(UUID resourceId, LocalDate specificDate);
    Optional<ResourceAvailability> findByResourceIdAndDayOfWeekAndSpecificDateIsNull(UUID resourceId, DayOfWeek dayOfWeek);
    List<ResourceAvailability> findAllByResourceIdAndSpecificDateOrderByUpdatedAtDesc(UUID resourceId, LocalDate specificDate);
    List<ResourceAvailability> findAllByResourceIdAndDayOfWeekAndSpecificDateIsNullOrderByUpdatedAtDesc(UUID resourceId, DayOfWeek dayOfWeek);
    List<ResourceAvailability> findByResourceIdOrderBySpecificDateAscDayOfWeekAsc(UUID resourceId);
}
