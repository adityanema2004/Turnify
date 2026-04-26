import type { TimeSlot } from "../types/resource-booking";

const timeToMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const minutesToTime = (minutes: number) => {
  const hrs = Math.floor(minutes / 60)
    .toString()
    .padStart(2, "0");
  const mins = (minutes % 60).toString().padStart(2, "0");
  return `${hrs}:${mins}`;
};

export function generateSlots(
  openTime: string,
  closeTime: string,
  slotDurationMinutes: number,
  bufferMinutes: number
): TimeSlot[] {
  if (!openTime || !closeTime || slotDurationMinutes <= 0 || bufferMinutes < 0) {
    return [];
  }

  const open = timeToMinutes(openTime);
  const close = timeToMinutes(closeTime);
  if (close <= open) {
    return [];
  }

  const slots: TimeSlot[] = [];
  let cursor = open;

  while (true) {
    const end = cursor + slotDurationMinutes;
    if (end > close) {
      break;
    }

    slots.push({
      startTime: minutesToTime(cursor),
      endTime: minutesToTime(end),
    });

    cursor = end + bufferMinutes;
    if (cursor >= close) {
      break;
    }
  }

  return slots;
}
