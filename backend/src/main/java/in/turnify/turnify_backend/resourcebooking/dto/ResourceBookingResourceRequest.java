package in.turnify.turnify_backend.resourcebooking.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class ResourceBookingResourceRequest {
    private UUID businessId;
    private String name;
    private String description;
    private Integer capacity;
    private Integer advanceBookingDays;
    private Integer sameDayCutoffMinutes;
}
