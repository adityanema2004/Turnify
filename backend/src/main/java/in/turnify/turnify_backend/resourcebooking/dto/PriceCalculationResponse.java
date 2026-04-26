package in.turnify.turnify_backend.resourcebooking.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class PriceCalculationResponse {
    private BigDecimal baseAmount;
    private BigDecimal discountAmount;
    private BigDecimal totalAmount;
    private List<PriceBreakdownItemDto> breakdown;
    private Integer totalSlots;
}
