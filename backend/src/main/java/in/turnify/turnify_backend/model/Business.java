package in.turnify.turnify_backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "businesses")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Business {

    @Id
    @GeneratedValue
    private UUID businessId;

    @Column(nullable = false)
    private String businessName;

    @Column(nullable = false)
    private String businessType;

    @Enumerated(EnumType.STRING)
    @Column
    private BusinessEngineType engineType;

    private String address;
    private String contactNumber;
    private String timezone;

    @Column(columnDefinition = "TEXT")
    private String cancellationPolicyJson;

    @Column(nullable = false)
    private UUID ownerId;   // 🔥 IMPORTANT

    private LocalDateTime createdAt;

    @PrePersist
    public void onCreate() {
        this.createdAt = LocalDateTime.now();
        if (this.engineType == null) {
            this.engineType = BusinessEngineType.QUEUE;
        }
        if (this.timezone == null || this.timezone.isBlank()) {
            this.timezone = "Asia/Kolkata";
        }
        if (this.cancellationPolicyJson == null || this.cancellationPolicyJson.isBlank()) {
            this.cancellationPolicyJson = "{\"fullRefundHours\":24,\"halfRefundHours\":12,\"halfRefundPercentage\":50}";
        }
    }
}
