package in.turnify.turnify_backend.resourcebooking.controller;

import in.turnify.turnify_backend.resourcebooking.dto.*;
import in.turnify.turnify_backend.resourcebooking.service.ResourceBookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/resource-booking")
@RequiredArgsConstructor
public class ResourceBookingController {

    private final ResourceBookingService resourceBookingService;

    @PostMapping("/resources")
    public ResourceBookingResourceResponse createResource(@RequestBody ResourceBookingResourceRequest request) {
        return resourceBookingService.createResource(request);
    }

    @PutMapping("/resources/{id}")
    public ResourceBookingResourceResponse updateResource(
            @PathVariable UUID id,
            @RequestBody ResourceBookingResourceRequest request
    ) {
        return resourceBookingService.updateResource(id, request);
    }

    @DeleteMapping("/resources/{id}")
    public void deactivateResource(@PathVariable UUID id) {
        resourceBookingService.deactivateResource(id);
    }

    @GetMapping("/resources/{id}/availability")
    public List<ResourceAvailabilityResponse> getAvailabilityConfigs(@PathVariable UUID id) {
        return resourceBookingService.getAvailabilityConfigs(id);
    }

    @PostMapping("/resources/{id}/availability")
    public ResourceAvailabilityResponse createAvailability(
            @PathVariable UUID id,
            @RequestBody ResourceAvailabilityRequest request
    ) {
        return resourceBookingService.upsertAvailability(id, null, request);
    }

    @PutMapping("/resources/{id}/availability/{availabilityId}")
    public ResourceAvailabilityResponse updateAvailability(
            @PathVariable UUID id,
            @PathVariable UUID availabilityId,
            @RequestBody ResourceAvailabilityRequest request
    ) {
        return resourceBookingService.upsertAvailability(id, availabilityId, request);
    }

    @DeleteMapping("/resources/{id}/availability/{availabilityId}")
    public void deleteAvailability(
            @PathVariable UUID id,
            @PathVariable UUID availabilityId
    ) {
        resourceBookingService.deleteAvailability(id, availabilityId);
    }

    @GetMapping("/resources/{id}/pricing")
    public ResourcePricingResponse getPricingConfig(@PathVariable UUID id) {
        return resourceBookingService.getPricingConfig(id);
    }

    @PostMapping("/resources/{id}/pricing")
    public ResourcePricingResponse upsertPricing(
            @PathVariable UUID id,
            @RequestBody ResourcePricingRequest request
    ) {
        return resourceBookingService.upsertPricing(id, request);
    }

    @PostMapping("/resources/{id}/block")
    public ResourceBlockedSlotResponse blockSlot(
            @PathVariable UUID id,
            @RequestBody ResourceBlockRequest request
    ) {
        return resourceBookingService.blockSlot(id, request);
    }

    @DeleteMapping("/resources/{id}/block/{blockId}")
    public void unblockSlot(
            @PathVariable UUID id,
            @PathVariable UUID blockId
    ) {
        resourceBookingService.unblockSlot(id, blockId);
    }

    @GetMapping("/resources/{id}/bookings")
    public List<ResourceBookingResponse> getResourceBookings(
            @PathVariable UUID id,
            @RequestParam(required = false) String date,
            @RequestParam(required = false) String status
    ) {
        return resourceBookingService.getResourceBookings(id, date, status);
    }

    @GetMapping("/business/{businessId}/dashboard")
    public ResourceBookingDashboardResponse getDashboard(
            @PathVariable UUID businessId,
            @RequestParam(required = false) String date
    ) {
        return resourceBookingService.getBusinessDashboard(businessId, date);
    }

    @GetMapping("/business/{businessId}/resources")
    public List<ResourceBookingResourceResponse> getBusinessResources(@PathVariable UUID businessId) {
        return resourceBookingService.getBusinessResources(businessId, false);
    }

    @GetMapping("/owner/business/{businessId}/resources")
    public List<ResourceBookingResourceResponse> getOwnerResources(@PathVariable UUID businessId) {
        return resourceBookingService.getBusinessResources(businessId, true);
    }

    @GetMapping("/resources/{id}/slots")
    public List<ResourceSlotResponse> getSlots(
            @PathVariable UUID id,
            @RequestParam String date
    ) {
        return resourceBookingService.getSlots(id, date);
    }

    @PostMapping("/bookings/lock")
    public BookingLockResponse lockBooking(
            @RequestBody BookingLockRequest request,
            @RequestHeader(value = "X-RateLimit-Key", required = false) String rateLimitKey
    ) {
        String key = rateLimitKey != null && !rateLimitKey.isBlank()
                ? rateLimitKey
                : request.getCustomerId() != null ? request.getCustomerId().toString() : "anonymous";
        return resourceBookingService.lockBooking(request, key);
    }

    @PostMapping("/bookings/{id}/confirm")
    public ResourceBookingResponse confirmBooking(
            @PathVariable UUID id,
            @RequestBody BookingConfirmRequest request
    ) {
        return resourceBookingService.confirmBooking(id, request);
    }

    @GetMapping("/bookings/{id}")
    public ResourceBookingResponse getBooking(@PathVariable UUID id) {
        return resourceBookingService.getBooking(id);
    }

    @PostMapping("/bookings/{id}/cancel")
    public ResourceBookingResponse cancelBooking(
            @PathVariable UUID id,
            @RequestBody BookingCancelRequest request
    ) {
        return resourceBookingService.cancelBooking(id, request);
    }

    @GetMapping("/customers/{customerId}/bookings")
    public List<ResourceBookingResponse> getCustomerBookings(
            @PathVariable UUID customerId,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "false") boolean upcoming
    ) {
        return resourceBookingService.getCustomerBookings(customerId, status, upcoming);
    }

    @PostMapping("/bookings/checkin")
    public ResourceBookingResponse checkIn(@RequestBody BookingCheckinRequest request) {
        return resourceBookingService.checkIn(request);
    }
}
