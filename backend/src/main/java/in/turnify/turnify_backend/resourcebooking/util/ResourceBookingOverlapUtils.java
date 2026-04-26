package in.turnify.turnify_backend.resourcebooking.util;

import java.time.LocalTime;

public final class ResourceBookingOverlapUtils {

    private ResourceBookingOverlapUtils() {
    }

    public static boolean overlaps(LocalTime requestedStart, LocalTime requestedEnd, LocalTime existingStart, LocalTime existingEnd) {
        int s1 = requestedStart.getHour() * 60 + requestedStart.getMinute();
        int e1 = requestedEnd.getHour() * 60 + requestedEnd.getMinute();
        if (e1 == 0 && s1 > 0) e1 = 1440;

        int s2 = existingStart.getHour() * 60 + existingStart.getMinute();
        int e2 = existingEnd.getHour() * 60 + existingEnd.getMinute();
        if (e2 == 0 && s2 > 0) e2 = 1440;

        return s1 < e2 && s2 < e1;
    }
}
