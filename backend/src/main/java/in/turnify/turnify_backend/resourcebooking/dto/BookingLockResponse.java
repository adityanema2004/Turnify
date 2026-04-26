package in.turnify.turnify_backend.resourcebooking.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
public class BookingLockResponse {
    private UUID bookingId;
    private String lockExpiresAt;
    private PriceCalculationResponse pricing;
}
