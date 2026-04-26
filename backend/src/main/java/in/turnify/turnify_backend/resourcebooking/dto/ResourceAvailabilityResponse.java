package in.turnify.turnify_backend.resourcebooking.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.List;
import java.util.UUID;

@Getter
@Builder
public class ResourceAvailabilityResponse {
    private UUID id;
    private String dayOfWeek;
    private String specificDate;
    private String openTime;
    private String closeTime;
    private Integer slotDurationMinutes;
    private Integer bufferMinutes;
    private Boolean closed;
    private List<TimeSlotDto> previewSlots;
}
