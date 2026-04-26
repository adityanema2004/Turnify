package in.turnify.turnify_backend.resourcebooking.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(
        name = "resource_booking_resources",
        indexes = {
                @Index(name = "idx_resource_booking_resource_business", columnList = "business_id"),
                @Index(name = "idx_resource_booking_resource_active", columnList = "business_id,is_active")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResourceBookingResource {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "business_id", nullable = false)
    private UUID businessId;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(length = 500)
    private String description;

    @Builder.Default
    @Column(nullable = false)
    private Integer capacity = 1;

    @Builder.Default
    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    @Builder.Default
    @Column(name = "advance_booking_days", nullable = false)
    private Integer advanceBookingDays = 7;

    @Builder.Default
    @Column(name = "same_day_cutoff_minutes", nullable = false)
    private Integer sameDayCutoffMinutes = 60;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    public void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
        if (capacity == null || capacity < 1) {
            capacity = 1;
        }
        if (isActive == null) {
            isActive = true;
        }
        if (advanceBookingDays == null || advanceBookingDays < 0) {
            advanceBookingDays = 7;
        }
        if (sameDayCutoffMinutes == null || sameDayCutoffMinutes < 0) {
            sameDayCutoffMinutes = 60;
        }
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
