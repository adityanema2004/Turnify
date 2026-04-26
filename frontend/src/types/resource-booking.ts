export type ResourceBookingPricingType = "FLAT" | "PEAK_OFFPEAK" | "DAY_BASED" | "DURATION_BASED";
export type ResourceSlotStatus = "AVAILABLE" | "BOOKED" | "BLOCKED" | "LOCKED";
export type ResourceBookingStatus = "PENDING" | "LOCKED" | "CONFIRMED" | "CANCELLED" | "COMPLETED" | "NO_SHOW";
export type ResourceBookingPaymentStatus = "UNPAID" | "PAID" | "REFUNDED";

export interface TimeSlot {
  startTime: string;
  endTime: string;
}

export interface ResourceBookingResource {
  id: string;
  businessId: string;
  name: string;
  description?: string;
  capacity: number;
  active: boolean;
  advanceBookingDays: number;
  sameDayCutoffMinutes: number;
  pricingSummary: string;
}

export interface ResourceAvailabilityConfig {
  id: string;
  dayOfWeek?: string;
  specificDate?: string;
  openTime?: string;
  closeTime?: string;
  slotDurationMinutes?: number;
  bufferMinutes: number;
  closed: boolean;
  previewSlots: TimeSlot[];
}

export interface ResourcePricing {
  id: string;
  pricingType: ResourceBookingPricingType;
  pricePerSlot: number;
  peakPrice?: number;
  peakStartTime?: string;
  peakEndTime?: string;
  weekendPrice?: number;
  weekdayPrice?: number;
  currency: string;
  discountTwoSlotPercentage?: number;
  discountFourSlotPercentage?: number;
}

export interface ResourceBlockedSlot {
  id: string;
  blockedDate: string;
  startTime: string;
  endTime: string;
  reason: string;
}

export interface ResourceSlot {
  startTime: string;
  endTime: string;
  status: ResourceSlotStatus;
  label: string;
}

export interface PriceBreakdownItem {
  label: string;
  amount: number;
}

export interface PriceCalculation {
  baseAmount: number;
  discountAmount: number;
  totalAmount: number;
  totalSlots: number;
  breakdown: PriceBreakdownItem[];
}

export interface BookingLockResponse {
  bookingId: string;
  lockExpiresAt: string;
  pricing: PriceCalculation;
}

export interface ResourceBooking {
  id: string;
  resourceId: string;
  resourceName: string;
  customerId: string;
  customerName: string;
  customerPhone?: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  totalSlots: number;
  totalAmount: number;
  status: ResourceBookingStatus;
  paymentStatus: ResourceBookingPaymentStatus;
  paymentReference?: string;
  lockExpiresAt?: string;
  bookingToken?: string;
  qrCodeUrl?: string;
  cancellationReason?: string;
  cancelledAt?: string;
  createdAt: string;
}

export interface ResourceDashboardItem {
  resource: ResourceBookingResource;
  slots: ResourceSlot[];
  bookings: ResourceBooking[];
}

export interface ResourceDashboard {
  date: string;
  totalBookings: number;
  revenueToday: number;
  upcomingBookings: number;
  resources: ResourceDashboardItem[];
}
