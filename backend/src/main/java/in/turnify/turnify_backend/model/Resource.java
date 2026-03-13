package in.turnify.turnify_backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(
        name = "resources",
        indexes = {
                @Index(name = "idx_resource_business", columnList = "business_id")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Resource {

    @Id
    @GeneratedValue
    private UUID resourceId;

    // 🔒 Multi-tenant isolation
    @Column(nullable = false, name = "business_id")
    private UUID businessId;

    // Example: Chair 1, Stylist A, Court 2
    @Column(nullable = false, length = 100)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ResourceStatus status;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    public void onCreate() {
        this.createdAt = LocalDateTime.now();

        if (this.status == null) {
            this.status = ResourceStatus.AVAILABLE;
        }
    }
}
