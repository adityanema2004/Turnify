package in.turnify.turnify_backend.resourcebooking.util;

import in.turnify.turnify_backend.resourcebooking.dto.PriceBreakdownItemDto;
import in.turnify.turnify_backend.resourcebooking.dto.PriceCalculationResponse;
import in.turnify.turnify_backend.resourcebooking.dto.TimeSlotDto;
import in.turnify.turnify_backend.resourcebooking.model.ResourceBookingPricingType;
import in.turnify.turnify_backend.resourcebooking.model.ResourcePricing;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public final class ResourcePricingCalculator {

    private ResourcePricingCalculator() {
    }

    public static PriceCalculationResponse calculate(ResourcePricing pricing, LocalDate bookingDate, List<TimeSlotDto> slots) {
        if (pricing == null) {
            throw new IllegalArgumentException("Pricing is not configured");
        }
        if (slots == null || slots.isEmpty()) {
            throw new IllegalArgumentException("At least one slot is required");
        }

        List<PriceBreakdownItemDto> breakdown = new ArrayList<>();
        BigDecimal baseAmount = BigDecimal.ZERO;
        BigDecimal discountAmount = BigDecimal.ZERO;

        if (pricing.getPricingType() == ResourceBookingPricingType.FLAT) {
            baseAmount = pricing.getPricePerSlot().multiply(BigDecimal.valueOf(slots.size()));
            breakdown.add(line("Flat pricing", baseAmount));
        } else if (pricing.getPricingType() == ResourceBookingPricingType.PEAK_OFFPEAK) {
            for (TimeSlotDto slot : slots) {
                boolean isPeak = pricing.getPeakStartTime() != null
                        && pricing.getPeakEndTime() != null
                        && !slot.getStartTime().isBefore(pricing.getPeakStartTime())
                        && slot.getStartTime().isBefore(pricing.getPeakEndTime());
                BigDecimal amount = isPeak && pricing.getPeakPrice() != null
                        ? pricing.getPeakPrice()
                        : pricing.getPricePerSlot();
                baseAmount = baseAmount.add(amount);
                breakdown.add(line((isPeak ? "Peak " : "Off-peak ") + slot.getStartTime(), amount));
            }
        } else if (pricing.getPricingType() == ResourceBookingPricingType.DAY_BASED) {
            boolean isWeekend = bookingDate.getDayOfWeek() == DayOfWeek.SATURDAY || bookingDate.getDayOfWeek() == DayOfWeek.SUNDAY;
            BigDecimal amountPerSlot = isWeekend && pricing.getWeekendPrice() != null
                    ? pricing.getWeekendPrice()
                    : pricing.getWeekdayPrice();
            baseAmount = amountPerSlot.multiply(BigDecimal.valueOf(slots.size()));
            breakdown.add(line(isWeekend ? "Weekend pricing" : "Weekday pricing", baseAmount));
        } else if (pricing.getPricingType() == ResourceBookingPricingType.DURATION_BASED) {
            baseAmount = pricing.getPricePerSlot().multiply(BigDecimal.valueOf(slots.size()));
            breakdown.add(line("Base duration pricing", baseAmount));
            if (slots.size() >= 4 && pricing.getDiscountFourSlotPercentage() != null) {
                discountAmount = percentage(baseAmount, pricing.getDiscountFourSlotPercentage());
                breakdown.add(line("4+ slot discount", discountAmount.negate()));
            } else if (slots.size() >= 2 && pricing.getDiscountTwoSlotPercentage() != null) {
                discountAmount = percentage(baseAmount, pricing.getDiscountTwoSlotPercentage());
                breakdown.add(line("2+ slot discount", discountAmount.negate()));
            }
        }

        BigDecimal total = baseAmount.subtract(discountAmount).setScale(2, RoundingMode.HALF_UP);
        return PriceCalculationResponse.builder()
                .baseAmount(baseAmount.setScale(2, RoundingMode.HALF_UP))
                .discountAmount(discountAmount.setScale(2, RoundingMode.HALF_UP))
                .totalAmount(total)
                .breakdown(breakdown)
                .totalSlots(slots.size())
                .build();
    }

    private static BigDecimal percentage(BigDecimal amount, BigDecimal percent) {
        return amount.multiply(percent).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
    }

    private static PriceBreakdownItemDto line(String label, BigDecimal amount) {
        return PriceBreakdownItemDto.builder()
                .label(label)
                .amount(amount.setScale(2, RoundingMode.HALF_UP))
                .build();
    }
}
