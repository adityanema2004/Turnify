package in.turnify.turnify_backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "queue_item_service")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class QueueItemService {
    @Id
    @GeneratedValue
    private UUID id;

    @Column(nullable = false)
    private UUID queueItemId;

    @Column(nullable = false)
    private UUID serviceId;

    @Column(precision = 10, scale = 2)
    private BigDecimal priceSnapshot;

    private LocalDateTime createdAt;
    @PrePersist
    public void onCreate(){
        this.createdAt=LocalDateTime.now();
        if (this.priceSnapshot == null) {
            this.priceSnapshot = BigDecimal.ZERO;
        }
    }
}
