package in.turnify.turnify_backend.dto;

import in.turnify.turnify_backend.model.QueueItemStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@Builder
public class QueueItemResponse {

    private UUID queueItemId;
    private Integer queuePosition;
    private QueueItemStatus status;

    private LocalDateTime estimatedStartTime;
    private LocalDateTime joinedAt;
    private LocalDateTime servedAt;

    // 👇 customer info
    private UUID customerId;
    private String customerName;
    private String customerPhone;

    // Services
    private List<ServiceSummaryDto> services;
    private Integer totalServiceDuration;

    // 👇 resource info (optional)
    private UUID assignedResourceId;
}
