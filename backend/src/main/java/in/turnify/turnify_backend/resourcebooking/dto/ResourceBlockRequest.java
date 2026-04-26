package in.turnify.turnify_backend.resourcebooking.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ResourceBlockRequest {
    private String blockedDate;
    private String startTime;
    private String endTime;
    private String reason;
}
