package in.turnify.turnify_backend.resourcebooking;

import in.turnify.turnify_backend.resourcebooking.util.ResourceBookingOverlapUtils;
import org.junit.jupiter.api.Test;

import java.time.LocalTime;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ResourceBookingOverlapUtilsTest {

    @Test
    void detectsOverlapForIntersectingRanges() {
        assertTrue(ResourceBookingOverlapUtils.overlaps(
                LocalTime.of(8, 0),
                LocalTime.of(9, 0),
                LocalTime.of(8, 30),
                LocalTime.of(9, 30)
        ));
    }

    @Test
    void treatsTouchingRangesAsNonOverlapping() {
        assertFalse(ResourceBookingOverlapUtils.overlaps(
                LocalTime.of(8, 0),
                LocalTime.of(9, 0),
                LocalTime.of(9, 0),
                LocalTime.of(10, 0)
        ));
    }
}
