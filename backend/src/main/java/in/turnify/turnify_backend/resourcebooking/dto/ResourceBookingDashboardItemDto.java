package in.turnify.turnify_backend.resourcebooking.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class ResourceBookingDashboardItemDto {
    private ResourceBookingResourceResponse resource;
    private List<ResourceSlotResponse> slots;
    private List<ResourceBookingResponse> bookings;
}
