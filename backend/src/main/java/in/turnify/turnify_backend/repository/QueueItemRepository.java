package in.turnify.turnify_backend.repository;

import in.turnify.turnify_backend.model.QueueItem;
import in.turnify.turnify_backend.model.QueueItemStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface QueueItemRepository extends JpaRepository<QueueItem, UUID> {

    List<QueueItem> findByQueueIdOrderByQueuePosition(UUID queueId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    List<QueueItem> findByQueueIdAndStatusOrderByQueuePosition(
            UUID queueId,
            QueueItemStatus status
    );

    boolean existsByQueueIdAndCustomerIdAndStatusIn(
            UUID queueId,
            UUID customerId,
            List<QueueItemStatus> statuses
    );

    @Query("""
        select coalesce(max(q.queuePosition), 0)
        from QueueItem q
        where q.queueId = :queueId
    """)
    int findMaxPosition(UUID queueId);

    List<QueueItem> findByQueueIdInAndStatusOrderByCompletedAtDesc(List<UUID> queueIds, QueueItemStatus status);
}
