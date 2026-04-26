package in.turnify.turnify_backend.resourcebooking.dto;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class ResourcePricingRequest {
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
