import api from "../utils/axios";
import type {
  BookingLockResponse,
  ResourceAvailabilityConfig,
  ResourceBlockedSlot,
  ResourceBooking,
  ResourceBookingResource,
  ResourceDashboard,
  ResourcePricing,
  ResourceSlot,
} from "../types/resource-booking";

const base = "/v1/resource-booking";

export const getOwnerResourceBookingResources = async (businessId: string) => {
  const response = await api.get<ResourceBookingResource[]>(`${base}/owner/business/${businessId}/resources`);
  return response.data;
};

export const getPublicResourceBookingResources = async (businessId: string) => {
  const response = await api.get<ResourceBookingResource[]>(`${base}/business/${businessId}/resources`);
  return response.data;
};

export const createResourceBookingResource = async (payload: Record<string, unknown>) => {
  const response = await api.post<ResourceBookingResource>(`${base}/resources`, payload);
  return response.data;
};

export const updateResourceBookingResource = async (resourceId: string, payload: Record<string, unknown>) => {
  const response = await api.put<ResourceBookingResource>(`${base}/resources/${resourceId}`, payload);
  return response.data;
};

export const deleteResourceBookingResource = async (resourceId: string) => {
  await api.delete(`${base}/resources/${resourceId}`);
};

export const saveResourceAvailability = async (resourceId: string, payload: Record<string, unknown>, availabilityId?: string) => {
  const response = availabilityId
    ? await api.put<ResourceAvailabilityConfig>(`${base}/resources/${resourceId}/availability/${availabilityId}`, payload)
    : await api.post<ResourceAvailabilityConfig>(`${base}/resources/${resourceId}/availability`, payload);
  return response.data;
};

export const deleteResourceAvailability = async (resourceId: string, availabilityId: string) => {
  await api.delete(`${base}/resources/${resourceId}/availability/${availabilityId}`);
};

export const getResourceAvailabilityConfigs = async (resourceId: string) => {
  const response = await api.get<ResourceAvailabilityConfig[]>(`${base}/resources/${resourceId}/availability`);
  return response.data;
};

export const getResourcePricingConfig = async (resourceId: string) => {
  const response = await api.get<ResourcePricing | null>(`${base}/resources/${resourceId}/pricing`);
  return response.data;
};

export const saveResourcePricing = async (resourceId: string, payload: Record<string, unknown>) => {
  const response = await api.post<ResourcePricing>(`${base}/resources/${resourceId}/pricing`, payload);
  return response.data;
};

export const blockResourceSlots = async (resourceId: string, payload: Record<string, unknown>) => {
  const response = await api.post<ResourceBlockedSlot>(`${base}/resources/${resourceId}/block`, payload);
  return response.data;
};

export const unblockResourceSlots = async (resourceId: string, blockId: string) => {
  await api.delete(`${base}/resources/${resourceId}/block/${blockId}`);
};

export const getResourceBookings = async (resourceId: string, date?: string, status?: string) => {
  const response = await api.get<ResourceBooking[]>(`${base}/resources/${resourceId}/bookings`, { params: { date, status } });
  return response.data;
};

export const getResourceDashboard = async (businessId: string, date?: string) => {
  const response = await api.get<ResourceDashboard>(`${base}/business/${businessId}/dashboard`, { params: { date } });
  return response.data;
};

export const getResourceSlots = async (resourceId: string, date: string) => {
  const response = await api.get<ResourceSlot[]>(`${base}/resources/${resourceId}/slots`, { params: { date } });
  return response.data;
};

export const lockResourceBooking = async (payload: Record<string, unknown>) => {
  const response = await api.post<BookingLockResponse>(`${base}/bookings/lock`, payload);
  return response.data;
};

export const confirmResourceBooking = async (bookingId: string, paymentReference: string) => {
  const response = await api.post<ResourceBooking>(`${base}/bookings/${bookingId}/confirm`, { paymentReference });
  return response.data;
};

export const getResourceBooking = async (bookingId: string) => {
  const response = await api.get<ResourceBooking>(`${base}/bookings/${bookingId}`);
  return response.data;
};

export const cancelResourceBooking = async (bookingId: string, cancellationReason: string) => {
  const response = await api.post<ResourceBooking>(`${base}/bookings/${bookingId}/cancel`, { cancellationReason });
  return response.data;
};

export const getCustomerResourceBookings = async (customerId: string, status?: string, upcoming?: boolean) => {
  const response = await api.get<ResourceBooking[]>(`${base}/customers/${customerId}/bookings`, { params: { status, upcoming } });
  return response.data;
};

export const checkInResourceBooking = async (payload: Record<string, unknown>) => {
  const response = await api.post<ResourceBooking>(`${base}/bookings/checkin`, payload);
  return response.data;
};
