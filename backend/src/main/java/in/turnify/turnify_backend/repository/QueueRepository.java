package in.turnify.turnify_backend.repository;

import in.turnify.turnify_backend.model.Queue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface QueueRepository extends JpaRepository<Queue, UUID> {
    Optional<Queue> findByBusinessIdAndQueueDate(UUID businessId, LocalDate queueDate);
    List<Queue> findByBusinessIdAndQueueDateBetween(UUID businessId, LocalDate fromDate, LocalDate toDate);
}
