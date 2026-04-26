package in.turnify.turnify_backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(
        name = "queue_items",
        uniqueConstraints = {
                @UniqueConstraint(
                        columnNames = {"queue_id", "customer_id", "status"}
                )
        },
        indexes = {
                @Index(
                        name = "idx_queue_queue_position",
                        columnList = "queue_id, queue_position"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class QueueItem {

    @Id
    @GeneratedValue
    private UUID queueItemId;

    @Column(nullable = false)
    private UUID queueId;

    @Column(nullable = false)
    private UUID customerId;

    @Column(nullable = false)
    private Integer queuePosition;

    private UUID assignedResourceId;
    private UUID preferredResourceId;

    @Column
    @Builder.Default
    private Boolean urgent = false;

    private LocalDateTime estimatedStartTime;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private QueueItemStatus status;

    private LocalDateTime joinedAt;
    private LocalDateTime servedAt;
    private LocalDateTime completedAt;

    @PrePersist
    public void onCreate() {
        this.joinedAt = LocalDateTime.now();
        if (this.status == null) {
            this.status = QueueItemStatus.WAITING;
        }
        if (this.urgent == null) {
            this.urgent = false;
        }
    }
}
