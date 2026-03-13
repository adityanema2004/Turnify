package in.turnify.turnify_backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(
        name = "queues",
        uniqueConstraints = {
                @UniqueConstraint(columnNames = {"business_id", "queue_date"})
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Queue {

    @Id
    @GeneratedValue
    private UUID queueId;

    @Column(nullable = false)
    private UUID businessId;

    @Column(nullable = false)
    private LocalDate queueDate;

    @Enumerated(value = EnumType.STRING)
    @Column(nullable = false)
    private QueueStatus status;

    private LocalDateTime createdAt;

    @PrePersist
    public void onCreate(){
        this.createdAt=LocalDateTime.now();
        if(this.queueDate==null){
            this.queueDate=LocalDate.now();
        }
        if(this.status==null){
            this.status=QueueStatus.ACTIVE;
        }
    }

}
