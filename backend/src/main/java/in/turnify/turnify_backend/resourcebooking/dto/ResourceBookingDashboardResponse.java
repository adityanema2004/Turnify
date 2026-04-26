package in.turnify.turnify_backend.resourcebooking.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class ResourceBookingDashboardResponse {
    private String date;
    private Integer totalBookings;
    private BigDecimal revenueToday;
    private Integer upcomingBookings;
    private List<ResourceBookingDashboardItemDto> resources;
}
