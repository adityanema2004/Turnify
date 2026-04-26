package in.turnify.turnify_backend.resourcebooking.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class BookingLockRequest {
    private UUID resourceId;
    private UUID customerId;
    private String bookingDate;
    private String startTime;
    private String endTime;
}
