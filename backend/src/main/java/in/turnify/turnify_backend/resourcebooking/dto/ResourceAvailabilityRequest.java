package in.turnify.turnify_backend.resourcebooking.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ResourceAvailabilityRequest {
    private String dayOfWeek;
    private String specificDate;
    private String openTime;
    private String closeTime;
    private Integer slotDurationMinutes;
    private Integer bufferMinutes;
    private Boolean isClosed;
}
