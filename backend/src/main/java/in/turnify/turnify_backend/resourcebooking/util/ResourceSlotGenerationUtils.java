package in.turnify.turnify_backend.resourcebooking.util;

import in.turnify.turnify_backend.resourcebooking.dto.TimeSlotDto;

import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

public final class ResourceSlotGenerationUtils {

    private ResourceSlotGenerationUtils() {}

    /**
     * Generates slots that fall within the SAME calendar day (up to but not past midnight).
     * If closeTime is past midnight (e.g. 02:00 for a 5pm-3am shift), slots only up to
     * the last slot ending AT or BEFORE midnight (00:00) are returned.
     */
    public static List<TimeSlotDto> generateSlotsForCurrentDay(
            LocalTime openTime, LocalTime closeTime, int slotDurationMinutes, int bufferMinutes
    ) {
        validate(openTime, closeTime, slotDurationMinutes, bufferMinutes);

        int startMins = toMinutes(openTime);
        int closeMins = toMinutes(closeTime);

        // Normalise: if close is at or before open, it must be next-day
        if (closeMins == 0 && startMins > 0) closeMins = 1440;
        else if (closeMins <= startMins)      closeMins += 1440;

        // For current-day view, cap slots at midnight (1440 mins)
        int effectiveClose = Math.min(closeMins, 1440);

        return build(startMins, effectiveClose, slotDurationMinutes, bufferMinutes, 0);
    }

    /**
     * Generates slots that spill over into the NEXT calendar day (start at or after midnight).
     * Only slots that START at 00:00 or later (up to the actual closeTime) are returned.
     * Returns an empty list if the shift doesn't cross midnight.
     */
    public static List<TimeSlotDto> generateSlotsForNextDay(
            LocalTime openTime, LocalTime closeTime, int slotDurationMinutes, int bufferMinutes
    ) {
        validate(openTime, closeTime, slotDurationMinutes, bufferMinutes);

        int startMins = toMinutes(openTime);
        int closeMins = toMinutes(closeTime);

        // Normalise
        if (closeMins == 0 && startMins > 0) closeMins = 1440;
        else if (closeMins <= startMins)      closeMins += 1440;

        // No spillover at all
        if (closeMins <= 1440) return List.of();

        // Spillover slots start at 1440 (= 00:00 next day) and go up to closeMins
        // We shift them back by 1440 so they map to normal LocalTime values (00:00–xx:xx)
        return build(1440, closeMins, slotDurationMinutes, bufferMinutes, 1440);
    }

    /** Backward-compatible wrapper — same as generateSlotsForCurrentDay. */
    public static List<TimeSlotDto> generateSlots(
            LocalTime openTime, LocalTime closeTime, int slotDurationMinutes, int bufferMinutes
    ) {
        return generateSlotsForCurrentDay(openTime, closeTime, slotDurationMinutes, bufferMinutes);
    }

    // ── Internals ─────────────────────────────────────────────────────────────

    /**
     * @param fromMins      absolute minutes where generation starts
     * @param toMins        absolute minutes where the last slot must END by (inclusive)
     * @param offsetMins    subtracted from absolute minutes to get LocalTime (0 or 1440)
     */
    private static List<TimeSlotDto> build(int fromMins, int toMins, int slotDuration, int buffer, int offsetMins) {
        List<TimeSlotDto> slots = new ArrayList<>();
        int cur = fromMins;
        while (cur + slotDuration <= toMins) {
            LocalTime start = fromAbsMins(cur - offsetMins);
            LocalTime end   = fromAbsMins(cur + slotDuration - offsetMins);
            slots.add(TimeSlotDto.builder().startTime(start).endTime(end).build());
            cur += slotDuration + buffer;
        }
        return slots;
    }

    private static int toMinutes(LocalTime t) {
        return t.getHour() * 60 + t.getMinute();
    }

    /** Maps absolute minutes (0–1440) to LocalTime, treating 1440 as 00:00. */
    private static LocalTime fromAbsMins(int mins) {
        return LocalTime.of((mins / 60) % 24, mins % 60);
    }

    private static void validate(LocalTime open, LocalTime close, int duration, int buffer) {
        if (open == null || close == null) throw new IllegalArgumentException("Open and close time are required");
        if (duration <= 0)                 throw new IllegalArgumentException("Slot duration must be positive");
        if (buffer < 0)                    throw new IllegalArgumentException("Buffer minutes cannot be negative");
    }
}
