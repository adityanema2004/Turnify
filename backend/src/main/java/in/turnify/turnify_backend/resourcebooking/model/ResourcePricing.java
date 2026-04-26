package in.turnify.turnify_backend.resourcebooking.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.UUID;

@Entity
@Table(name = "resource_pricing")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResourcePricing {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "resource_id", nullable = false, unique = true)
    private UUID resourceId;

    @Enumerated(EnumType.STRING)
    @Column(name = "pricing_type", nullable = false)
    private ResourceBookingPricingType pricingType;

    @Column(name = "price_per_slot", nullable = false, precision = 12, scale = 2)
    private BigDecimal pricePerSlot;

    @Column(name = "peak_price", precision = 12, scale = 2)
    private BigDecimal peakPrice;

    @Column(name = "peak_start_time")
    private LocalTime peakStartTime;

    @Column(name = "peak_end_time")
    private LocalTime peakEndTime;

    @Column(name = "weekend_price", precision = 12, scale = 2)
    private BigDecimal weekendPrice;

    @Column(name = "weekday_price", precision = 12, scale = 2)
    private BigDecimal weekdayPrice;

    @Builder.Default
    @Column(nullable = false, length = 10)
    private String currency = "INR";

    @Column(name = "discount_two_slot_percentage", precision = 5, scale = 2)
    private BigDecimal discountTwoSlotPercentage;

    @Column(name = "discount_four_slot_percentage", precision = 5, scale = 2)
    private BigDecimal discountFourSlotPercentage;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    public void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
        if (currency == null || currency.isBlank()) {
            currency = "INR";
        }
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
