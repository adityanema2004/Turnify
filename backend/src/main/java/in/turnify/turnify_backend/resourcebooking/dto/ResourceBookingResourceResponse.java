package in.turnify.turnify_backend.resourcebooking.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
public class ResourceBookingResourceResponse {
    private UUID id;
    private UUID businessId;
    private String name;
    private String description;
    private Integer capacity;
    private Boolean active;
    private Integer advanceBookingDays;
    private Integer sameDayCutoffMinutes;
    private String pricingSummary;
}
