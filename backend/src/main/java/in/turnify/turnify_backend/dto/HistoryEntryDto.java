package in.turnify.turnify_backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@Builder
public class HistoryEntryDto {
    private UUID queueItemId;
    private String customerName;
    private String customerPhone;
    private LocalDateTime completedAt;
    private BigDecimal totalCost;
    private List<ServiceSummaryDto> services;
    /** "QUEUE" or "RESOURCE" — used by frontend to render correctly */
    private String bookingType;
    /** Only set for RESOURCE bookings */
    private String bookingToken;
    /** Only set for RESOURCE bookings (ISO date) */
    private String bookingDate;
}
