package in.turnify.turnify_backend.resourcebooking.dto;

import in.turnify.turnify_backend.resourcebooking.model.ResourceSlotStatus;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ResourceSlotResponse {
    private String startTime;
    private String endTime;
    private ResourceSlotStatus status;
    private String label;
}
