package in.turnify.turnify_backend.resourcebooking.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class BookingCancelRequest {
    private String cancellationReason;
}
