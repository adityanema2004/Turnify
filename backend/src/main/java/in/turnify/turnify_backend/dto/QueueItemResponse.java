package in.turnify.turnify_backend.dto;

import in.turnify.turnify_backend.model.QueueItemStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@Builder
public class QueueItemResponse {

    private UUID queueItemId;
    private Integer queuePosition;
    private QueueItemStatus status;
    private LocalDate queueDate;

    private LocalDateTime estimatedStartTime;
    private LocalDateTime joinedAt;
    private LocalDateTime servedAt;
    private LocalDateTime completedAt;
    private Boolean urgent;
    private UUID preferredResourceId;

    private UUID customerId;
    private String customerName;
    private String customerPhone;

    private List<ServiceSummaryDto> services;
    private Integer totalServiceDuration;
    private BigDecimal totalCost;

    private UUID assignedResourceId;
}
