package in.turnify.turnify_backend.resourcebooking;

import in.turnify.turnify_backend.resourcebooking.dto.TimeSlotDto;
import in.turnify.turnify_backend.resourcebooking.util.ResourceSlotGenerationUtils;
import org.junit.jupiter.api.Test;

import java.time.LocalTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ResourceSlotGenerationUtilsTest {

    @Test
    void generatesSlotsWithBufferAndExcludesOverflowingSlot() {
        List<TimeSlotDto> slots = ResourceSlotGenerationUtils.generateSlots(
                LocalTime.of(6, 0),
                LocalTime.of(9, 0),
                60,
                15
        );

        assertEquals(2, slots.size());
        assertEquals(LocalTime.of(6, 0), slots.get(0).getStartTime());
        assertEquals(LocalTime.of(7, 0), slots.get(0).getEndTime());
        assertEquals(LocalTime.of(7, 15), slots.get(1).getStartTime());
        assertEquals(LocalTime.of(8, 15), slots.get(1).getEndTime());
    }

    @Test
    void returnsEmptyWhenCloseTimeIsNotAfterOpenTime() {
        List<TimeSlotDto> slots = ResourceSlotGenerationUtils.generateSlots(
                LocalTime.of(10, 0),
                LocalTime.of(10, 0),
                30,
                0
        );

        assertEquals(0, slots.size());
    }
}
