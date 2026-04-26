package in.turnify.turnify_backend.resourcebooking.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.UUID;

@Getter
@Builder
public class ResourcePricingResponse {
    private UUID id;
    private String pricingType;
    private BigDecimal pricePerSlot;
    private BigDecimal peakPrice;
    private String peakStartTime;
    private String peakEndTime;
    private BigDecimal weekendPrice;
    private BigDecimal weekdayPrice;
    private String currency;
    private BigDecimal discountTwoSlotPercentage;
    private BigDecimal discountFourSlotPercentage;
}
