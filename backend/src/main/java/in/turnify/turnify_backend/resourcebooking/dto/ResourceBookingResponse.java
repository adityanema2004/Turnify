package in.turnify.turnify_backend.resourcebooking.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.UUID;

@Getter
@Builder
public class ResourceBookingResponse {
    private UUID id;
    private UUID resourceId;
    private String resourceName;
    private UUID customerId;
    private String customerName;
    private String customerPhone;
    private String bookingDate;
    private String startTime;
    private String endTime;
    private Integer durationMinutes;
    private Integer totalSlots;
    private BigDecimal totalAmount;
    private String status;
    private String paymentStatus;
    private String paymentReference;
    private String lockExpiresAt;
    private String bookingToken;
    private String qrCodeUrl;
    private String cancellationReason;
    private String cancelledAt;
    private String createdAt;
}
