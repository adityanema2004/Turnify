package in.turnify.turnify_backend.repository;

import in.turnify.turnify_backend.model.QueueItemService;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface QueueItemServiceRepository extends JpaRepository<QueueItemService, UUID> {

    List<QueueItemService> findByQueueItemId(UUID queueItemId);
}
