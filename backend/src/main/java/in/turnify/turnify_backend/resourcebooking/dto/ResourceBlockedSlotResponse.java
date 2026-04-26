package in.turnify.turnify_backend.resourcebooking.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
public class ResourceBlockedSlotResponse {
    private UUID id;
    private String blockedDate;
    private String startTime;
    private String endTime;
    private String reason;
}
