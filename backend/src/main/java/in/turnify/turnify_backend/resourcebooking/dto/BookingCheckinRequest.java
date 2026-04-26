package in.turnify.turnify_backend.resourcebooking.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class BookingCheckinRequest {
    private String bookingToken;
    private String qrCodeData;
}
