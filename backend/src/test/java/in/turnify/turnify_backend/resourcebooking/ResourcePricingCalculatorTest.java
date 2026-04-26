package in.turnify.turnify_backend.resourcebooking;

import in.turnify.turnify_backend.resourcebooking.dto.PriceCalculationResponse;
import in.turnify.turnify_backend.resourcebooking.dto.TimeSlotDto;
import in.turnify.turnify_backend.resourcebooking.model.ResourceBookingPricingType;
import in.turnify.turnify_backend.resourcebooking.model.ResourcePricing;
import in.turnify.turnify_backend.resourcebooking.util.ResourcePricingCalculator;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ResourcePricingCalculatorTest {

    @Test
    void calculatesPeakOffPeakPricingAcrossSlots() {
        ResourcePricing pricing = ResourcePricing.builder()
                .pricingType(ResourceBookingPricingType.PEAK_OFFPEAK)
                .pricePerSlot(BigDecimal.valueOf(1000))
                .peakPrice(BigDecimal.valueOf(1500))
                .peakStartTime(LocalTime.of(17, 0))
                .peakEndTime(LocalTime.of(22, 0))
                .currency("INR")
                .build();

        PriceCalculationResponse result = ResourcePricingCalculator.calculate(
                pricing,
                LocalDate.of(2026, 4, 4),
                List.of(
                        TimeSlotDto.builder().startTime(LocalTime.of(16, 0)).endTime(LocalTime.of(17, 0)).build(),
                        TimeSlotDto.builder().startTime(LocalTime.of(17, 0)).endTime(LocalTime.of(18, 0)).build()
                )
        );

        assertEquals(BigDecimal.valueOf(2500).setScale(2), result.getTotalAmount());
    }

    @Test
    void appliesDurationDiscount() {
        ResourcePricing pricing = ResourcePricing.builder()
                .pricingType(ResourceBookingPricingType.DURATION_BASED)
                .pricePerSlot(BigDecimal.valueOf(500))
                .discountTwoSlotPercentage(BigDecimal.valueOf(10))
                .discountFourSlotPercentage(BigDecimal.valueOf(20))
                .currency("INR")
                .build();

        PriceCalculationResponse result = ResourcePricingCalculator.calculate(
                pricing,
                LocalDate.of(2026, 4, 5),
                List.of(
                        TimeSlotDto.builder().startTime(LocalTime.of(8, 0)).endTime(LocalTime.of(9, 0)).build(),
                        TimeSlotDto.builder().startTime(LocalTime.of(9, 0)).endTime(LocalTime.of(10, 0)).build()
                )
        );

        assertEquals(BigDecimal.valueOf(900).setScale(2), result.getTotalAmount());
        assertEquals(BigDecimal.valueOf(100).setScale(2), result.getDiscountAmount());
    }
}
