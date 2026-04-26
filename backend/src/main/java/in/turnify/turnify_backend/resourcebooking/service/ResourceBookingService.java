package in.turnify.turnify_backend.resourcebooking.service;

import in.turnify.turnify_backend.model.Business;
import in.turnify.turnify_backend.model.Customer;
import in.turnify.turnify_backend.model.User;
import in.turnify.turnify_backend.repository.BusinessRepository;
import in.turnify.turnify_backend.repository.CustomerRepository;
import in.turnify.turnify_backend.resourcebooking.dto.*;
import in.turnify.turnify_backend.resourcebooking.model.*;
import in.turnify.turnify_backend.resourcebooking.repository.*;
import in.turnify.turnify_backend.resourcebooking.util.ResourceBookingOverlapUtils;
import in.turnify.turnify_backend.resourcebooking.util.ResourcePricingCalculator;
import in.turnify.turnify_backend.resourcebooking.util.ResourceSlotGenerationUtils;
import in.turnify.turnify_backend.security.SecurityUtils;
import in.turnify.turnify_backend.service.BusinessService;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ResourceBookingService {

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ISO_LOCAL_DATE;
    private static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter.ofPattern("HH:mm");

    private final ResourceBookingResourceRepository resourceRepository;
    private final ResourceAvailabilityRepository availabilityRepository;
    private final ResourcePricingRepository pricingRepository;
    private final ResourceBlockedSlotRepository blockedSlotRepository;
    private final ResourceBookingRepository bookingRepository;
    private final BusinessService businessService;
    private final BusinessRepository businessRepository;
    private final CustomerRepository customerRepository;
    private final SecurityUtils securityUtils;
    private final ResourceBookingEventService eventService;
    private final ResourceBookingRateLimitService rateLimitService;

    @Transactional
    public ResourceBookingResourceResponse createResource(ResourceBookingResourceRequest request) {
        validateResourceRequest(request);
        businessService.validateAndGetOwnedBusiness(request.getBusinessId());

        ResourceBookingResource resource = resourceRepository.save(ResourceBookingResource.builder()
                .businessId(request.getBusinessId())
                .name(request.getName().trim())
                .description(trimToNull(request.getDescription()))
                .capacity(defaultIfNull(request.getCapacity(), 1))
                .advanceBookingDays(defaultIfNull(request.getAdvanceBookingDays(), 7))
                .sameDayCutoffMinutes(defaultIfNull(request.getSameDayCutoffMinutes(), 60))
                .build());

        return mapResource(resource, pricingRepository.findByResourceId(resource.getId()).orElse(null));
    }

    @Transactional
    public ResourceBookingResourceResponse updateResource(UUID resourceId, ResourceBookingResourceRequest request) {
        ResourceBookingResource resource = getOwnedResource(resourceId);
        if (request.getName() != null && !request.getName().isBlank()) {
            resource.setName(request.getName().trim());
        }
        resource.setDescription(trimToNull(request.getDescription()));
        if (request.getCapacity() != null && request.getCapacity() > 0) {
            resource.setCapacity(request.getCapacity());
        }
        if (request.getAdvanceBookingDays() != null && request.getAdvanceBookingDays() >= 0) {
            resource.setAdvanceBookingDays(request.getAdvanceBookingDays());
        }
        if (request.getSameDayCutoffMinutes() != null && request.getSameDayCutoffMinutes() >= 0) {
            resource.setSameDayCutoffMinutes(request.getSameDayCutoffMinutes());
        }
        return mapResource(resourceRepository.save(resource), pricingRepository.findByResourceId(resourceId).orElse(null));
    }

    @Transactional
    public void deactivateResource(UUID resourceId) {
        ResourceBookingResource resource = getOwnedResource(resourceId);
        resource.setIsActive(false);
        resourceRepository.save(resource);
    }

    @Transactional(readOnly = true)
    public List<ResourceBookingResourceResponse> getBusinessResources(UUID businessId, boolean ownerContext) {
        if (ownerContext) {
            businessService.validateAndGetAccessibleBusiness(businessId);
            return resourceRepository.findByBusinessIdOrderByNameAsc(businessId).stream()
                    .filter(resource -> Boolean.TRUE.equals(resource.getIsActive()))
                    .map(resource -> mapResource(resource, pricingRepository.findByResourceId(resource.getId()).orElse(null)))
                    .toList();
        }

        return resourceRepository.findByBusinessIdAndIsActiveTrueOrderByNameAsc(businessId).stream()
                .map(resource -> mapResource(resource, pricingRepository.findByResourceId(resource.getId()).orElse(null)))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResourceAvailabilityResponse> getAvailabilityConfigs(UUID resourceId) {
        getOwnedResource(resourceId);
        return availabilityRepository.findByResourceIdOrderBySpecificDateAscDayOfWeekAsc(resourceId)
                .stream()
                .map(this::mapAvailability)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResourcePricingResponse getPricingConfig(UUID resourceId) {
        getOwnedResource(resourceId);
        return pricingRepository.findByResourceId(resourceId)
                .map(this::mapPricing)
                .orElse(null);
    }

    @Transactional
    public ResourceAvailabilityResponse upsertAvailability(UUID resourceId, UUID availabilityId, ResourceAvailabilityRequest request) {
        ResourceBookingResource resource = getOwnedResource(resourceId);
        LocalDate specificDate = parseOptionalDate(request.getSpecificDate());
        DayOfWeek dayOfWeek = specificDate == null ? parseDayOfWeek(request.getDayOfWeek()) : null;

        ResourceAvailability availability = availabilityId != null
                ? getOwnedAvailability(resourceId, availabilityId)
                : new ResourceAvailability();

        availability.setResourceId(resource.getId());
        availability.setSpecificDate(specificDate);
        availability.setDayOfWeek(dayOfWeek);
        availability.setOpenTime(parseOptionalTime(request.getOpenTime()));
        availability.setCloseTime(parseOptionalTime(request.getCloseTime()));
        availability.setSlotDurationMinutes(request.getSlotDurationMinutes());
        availability.setBufferMinutes(defaultIfNull(request.getBufferMinutes(), 0));
        availability.setIsClosed(Boolean.TRUE.equals(request.getIsClosed()));

        validateAvailability(availability);
        availability = availabilityRepository.save(availability);
        return mapAvailability(availability);
    }

    @Transactional
    public ResourcePricingResponse upsertPricing(UUID resourceId, ResourcePricingRequest request) {
        getOwnedResource(resourceId);
        ResourcePricing pricing = pricingRepository.findByResourceId(resourceId)
                .orElse(ResourcePricing.builder().resourceId(resourceId).build());

        pricing.setPricingType(parsePricingType(request.getPricingType()));
        pricing.setPricePerSlot(nullableMoney(request.getPricePerSlot()));
        pricing.setPeakPrice(nullableMoney(request.getPeakPrice()));
        pricing.setPeakStartTime(parseOptionalTime(request.getPeakStartTime()));
        pricing.setPeakEndTime(parseOptionalTime(request.getPeakEndTime()));
        pricing.setWeekendPrice(nullableMoney(request.getWeekendPrice()));
        pricing.setWeekdayPrice(nullableMoney(request.getWeekdayPrice()));
        pricing.setCurrency(request.getCurrency());
        pricing.setDiscountTwoSlotPercentage(nullableMoney(request.getDiscountTwoSlotPercentage()));
        pricing.setDiscountFourSlotPercentage(nullableMoney(request.getDiscountFourSlotPercentage()));

        validatePricing(pricing);
        return mapPricing(pricingRepository.save(pricing));
    }

    @Transactional
    public ResourceBlockedSlotResponse blockSlot(UUID resourceId, ResourceBlockRequest request) {
        ResourceBookingResource resource = getOwnedResource(resourceId);
        ResourceBlockedSlot block = ResourceBlockedSlot.builder()
                .resourceId(resource.getId())
                .blockedDate(parseDate(request.getBlockedDate()))
                .startTime(parseTime(request.getStartTime()))
                .endTime(parseTime(request.getEndTime()))
                .reason(requireText(request.getReason(), "Reason is required"))
                .createdBy(currentUser().getId())
                .build();
        validateTimeRange(block.getStartTime(), block.getEndTime());
        return mapBlocked(blockedSlotRepository.save(block));
    }

    @Transactional
    public void unblockSlot(UUID resourceId, UUID blockId) {
        getOwnedResource(resourceId);
        ResourceBlockedSlot block = blockedSlotRepository.findById(blockId)
                .orElseThrow(() -> new RuntimeException("Blocked slot not found"));
        if (!block.getResourceId().equals(resourceId)) {
            throw new RuntimeException("Blocked slot does not belong to this resource");
        }
        blockedSlotRepository.delete(block);
    }

    @Transactional(readOnly = true)
    public List<ResourceBookingResponse> getResourceBookings(UUID resourceId, String date, String status) {
        ResourceBookingResource resource = getAccessibleResource(resourceId);
        LocalDate targetDate = date != null && !date.isBlank() ? parseDate(date) : LocalDate.now();

        return bookingRepository.findByResourceIdAndBookingDateOrderByStartTimeAsc(resource.getId(), targetDate).stream()
                .filter(booking -> status == null || status.isBlank() || booking.getStatus().name().equalsIgnoreCase(status))
                .map(this::mapBooking)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResourceSlotResponse> getSlots(UUID resourceId, String date) {
        ResourceBookingResource resource = getPublicResource(resourceId);
        LocalDate targetDate = parseDate(date);
        validateBookingWindow(resource, targetDate, null);
        return buildSlotAvailability(resource, targetDate);
    }

    @Transactional
    public BookingLockResponse lockBooking(BookingLockRequest request, String rateLimitKey) {
        rateLimitService.validateLockRequest(rateLimitKey);

        ResourceBookingResource resource = getPublicResource(request.getResourceId());
        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        LocalDate bookingDate = parseDate(request.getBookingDate());
        LocalTime startTime = parseTime(request.getStartTime());
        LocalTime endTime = parseTime(request.getEndTime());
        validateBookingWindow(resource, bookingDate, startTime);
        validateTimeRange(startTime, endTime);

        List<TimeSlotDto> selectedSlots = resolveSelectedSlots(resource, bookingDate, startTime, endTime);

        bookingRepository.findOverlappingBookingsForUpdate(
                resource.getId(),
                bookingDate,
                startTime,
                endTime,
                List.of(ResourceBookingStatus.LOCKED, ResourceBookingStatus.CONFIRMED),
                LocalDateTime.now()
        );

        ensureNoConflicts(resource, bookingDate, selectedSlots);

        PriceCalculationResponse pricing = ResourcePricingCalculator.calculate(
                pricingRepository.findByResourceId(resource.getId()).orElseThrow(() -> new RuntimeException("Pricing not configured")),
                bookingDate,
                selectedSlots
        );

        ResourceBooking booking = bookingRepository.save(ResourceBooking.builder()
                .resourceId(resource.getId())
                .customerId(customer.getCustomerId())
                .bookingDate(bookingDate)
                .startTime(startTime)
                .endTime(endTime)
                .durationMinutes((int) Duration.between(startTime, endTime).toMinutes())
                .totalSlots(selectedSlots.size())
                .totalAmount(pricing.getTotalAmount())
                .status(ResourceBookingStatus.LOCKED)
                .lockExpiresAt(LocalDateTime.now().plusMinutes(5))
                .paymentStatus(ResourceBookingPaymentStatus.UNPAID)
                .build());

        eventService.notify("BOOKING_LOCKED", Map.of(
                "resource", resource.getName(),
                "bookingId", booking.getId(),
                "customer", customer.getName()
        ));
        eventService.emitAnalytics("resource_booking_created", Map.of("bookingId", booking.getId(), "resourceId", resource.getId()));

        return BookingLockResponse.builder()
                .bookingId(booking.getId())
                .lockExpiresAt(booking.getLockExpiresAt() != null ? booking.getLockExpiresAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME) : null)
                .pricing(pricing)
                .build();
    }

    @Transactional
    public ResourceBookingResponse confirmBooking(UUID bookingId, BookingConfirmRequest request) {
        ResourceBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (booking.getStatus() != ResourceBookingStatus.LOCKED) {
            throw new RuntimeException("Only locked bookings can be confirmed");
        }
        if (booking.getLockExpiresAt() == null || booking.getLockExpiresAt().isBefore(LocalDateTime.now())) {
            booking.setStatus(ResourceBookingStatus.CANCELLED);
            booking.setCancellationReason("Lock expired");
            booking.setCancelledAt(LocalDateTime.now());
            bookingRepository.save(booking);
            throw new RuntimeException("Your slot reservation has expired");
        }

        booking.setStatus(ResourceBookingStatus.CONFIRMED);
        booking.setPaymentStatus(ResourceBookingPaymentStatus.PAID);
        booking.setPaymentReference(trimToNull(request.getPaymentReference()));
        booking.setBookingToken(generateToken());
        booking.setQrCodeUrl("turnify://resource-booking/" + booking.getBookingToken());

        ResourceBooking saved = bookingRepository.save(booking);
        eventService.notify("BOOKING_CONFIRMED", Map.of("bookingId", saved.getId(), "token", saved.getBookingToken()));
        eventService.emitAnalytics("resource_booking_confirmed", Map.of("bookingId", saved.getId(), "resourceId", saved.getResourceId()));
        return mapBooking(saved);
    }

    @Transactional(readOnly = true)
    public ResourceBookingResponse getBooking(UUID bookingId) {
        return bookingRepository.findById(bookingId)
                .map(this::mapBooking)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
    }

    @Transactional
    public ResourceBookingResponse cancelBooking(UUID bookingId, BookingCancelRequest request) {
        ResourceBooking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (booking.getStatus() != ResourceBookingStatus.CONFIRMED && booking.getStatus() != ResourceBookingStatus.LOCKED) {
            throw new RuntimeException("Booking cannot be cancelled");
        }

        int refundPercentage = calculateRefundPercentage(booking);
        booking.setStatus(ResourceBookingStatus.CANCELLED);
        booking.setCancellationReason(trimToNull(request.getCancellationReason()));
        booking.setCancelledAt(LocalDateTime.now());
        if (refundPercentage > 0) {
            booking.setPaymentStatus(ResourceBookingPaymentStatus.REFUNDED);
        }

        ResourceBooking saved = bookingRepository.save(booking);
        eventService.notify("BOOKING_CANCELLED", Map.of("bookingId", saved.getId(), "refundPercentage", refundPercentage));
        eventService.emitAnalytics("resource_booking_cancelled", Map.of("bookingId", saved.getId()));
        return mapBooking(saved);
    }

    @Transactional(readOnly = true)
    public List<ResourceBookingResponse> getCustomerBookings(UUID customerId, String status, boolean upcoming) {
        List<ResourceBooking> bookings = status != null && !status.isBlank()
                ? bookingRepository.findByCustomerIdAndStatusOrderByBookingDateDescStartTimeDesc(customerId, ResourceBookingStatus.valueOf(status.toUpperCase()))
                : bookingRepository.findByCustomerIdOrderByBookingDateDescStartTimeDesc(customerId);

        LocalDate today = LocalDate.now();
        return bookings.stream()
                .filter(booking -> !upcoming || !booking.getBookingDate().isBefore(today))
                .map(this::mapBooking)
                .toList();
    }

    @Transactional
    public ResourceBookingResponse checkIn(BookingCheckinRequest request) {
        String token = request.getBookingToken() != null && !request.getBookingToken().isBlank()
                ? request.getBookingToken()
                : request.getQrCodeData();

        if (token == null || token.isBlank()) {
            throw new RuntimeException("Booking token is required");
        }

        ResourceBooking booking = bookingRepository.findByBookingToken(token.replace("turnify://resource-booking/", ""))
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        getAccessibleResource(booking.getResourceId());

        if (booking.getStatus() != ResourceBookingStatus.CONFIRMED) {
            throw new RuntimeException("Only confirmed bookings can be checked in");
        }

        booking.setStatus(ResourceBookingStatus.COMPLETED);
        ResourceBooking saved = bookingRepository.save(booking);
        eventService.emitAnalytics("resource_booking_completed", Map.of("bookingId", saved.getId()));
        return mapBooking(saved);
    }

    @Transactional(readOnly = true)
    public ResourceBookingDashboardResponse getBusinessDashboard(UUID businessId, String date) {
        businessService.validateAndGetAccessibleBusiness(businessId);
        LocalDate targetDate = date != null && !date.isBlank() ? parseDate(date) : LocalDate.now();
        List<ResourceBookingResource> resources = resourceRepository.findByBusinessIdOrderByNameAsc(businessId);

        // Pre-load all customers for bookings in one pass to avoid N+1 queries
        List<UUID> allCustomerIds = resources.stream()
                .flatMap(resource -> bookingRepository.findByResourceIdAndBookingDateOrderByStartTimeAsc(resource.getId(), targetDate).stream())
                .map(ResourceBooking::getCustomerId)
                .distinct()
                .toList();
        Map<UUID, Customer> customerMap = customerRepository.findAllById(allCustomerIds).stream()
                .collect(Collectors.toMap(Customer::getCustomerId, c -> c));

        List<ResourceBookingDashboardItemDto> items = resources.stream()
                .map(resource -> {
                    List<ResourceBooking> resourceBookings = bookingRepository.findByResourceIdAndBookingDateOrderByStartTimeAsc(resource.getId(), targetDate);
                    return ResourceBookingDashboardItemDto.builder()
                            .resource(mapResource(resource, pricingRepository.findByResourceId(resource.getId()).orElse(null)))
                            .slots(safeBuildSlotAvailability(resource, targetDate))
                            .bookings(resourceBookings.stream()
                                    .map(b -> mapBookingWithContext(b, resource, customerMap.get(b.getCustomerId())))
                                    .toList())
                            .build();
                })
                .toList();

        List<ResourceBookingResponse> flatBookings = items.stream()
                .flatMap(item -> item.getBookings().stream())
                .toList();

        BigDecimal revenue = flatBookings.stream()
                .filter(booking -> "CONFIRMED".equals(booking.getStatus()) || "COMPLETED".equals(booking.getStatus()))
                .map(ResourceBookingResponse::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        int upcoming = (int) flatBookings.stream()
                .filter(booking -> parseDate(booking.getBookingDate()).isAfter(LocalDate.now())
                        || (parseDate(booking.getBookingDate()).isEqual(LocalDate.now())
                        && parseTime(booking.getStartTime()).isAfter(LocalTime.now())))
                .count();

        return ResourceBookingDashboardResponse.builder()
                .date(targetDate.format(DATE_FORMAT))
                .totalBookings(flatBookings.size())
                .revenueToday(revenue)
                .upcomingBookings(upcoming)
                .resources(items)
                .build();
    }

    @Transactional
    @Scheduled(fixedRate = 60000)
    public void releaseExpiredLocks() {
        List<ResourceBooking> expired = bookingRepository.findByStatusAndLockExpiresAtBefore(ResourceBookingStatus.LOCKED, LocalDateTime.now());
        for (ResourceBooking booking : expired) {
            booking.setStatus(ResourceBookingStatus.CANCELLED);
            booking.setCancellationReason("Lock expired");
            booking.setCancelledAt(LocalDateTime.now());
        }
        if (!expired.isEmpty()) {
            bookingRepository.saveAll(expired);
            expired.forEach(booking -> eventService.notify("LOCK_EXPIRED", Map.of("bookingId", booking.getId())));
        }
    }

    private List<ResourceSlotResponse> buildSlotAvailability(ResourceBookingResource resource, LocalDate date) {
        List<TimeSlotDto> generatedSlots = new ArrayList<>();

        // 1. Spillover from yesterday
        List<ResourceAvailability> yesterdays = resolveAvailability(resource.getId(), date.minusDays(1));
        for (ResourceAvailability yesterday : yesterdays) {
            if (!Boolean.TRUE.equals(yesterday.getIsClosed()) && yesterday.getOpenTime() != null && yesterday.getCloseTime() != null) {
                generatedSlots.addAll(ResourceSlotGenerationUtils.generateSlotsForNextDay(
                        yesterday.getOpenTime(), yesterday.getCloseTime(),
                        yesterday.getSlotDurationMinutes(), yesterday.getBufferMinutes()
                ));
            }
        }

        // 2. Main slots for today
        List<ResourceAvailability> todays = resolveAvailability(resource.getId(), date);
        for (ResourceAvailability today : todays) {
            if (!Boolean.TRUE.equals(today.getIsClosed()) && today.getOpenTime() != null && today.getCloseTime() != null) {
                generatedSlots.addAll(ResourceSlotGenerationUtils.generateSlotsForCurrentDay(
                        today.getOpenTime(), today.getCloseTime(),
                        today.getSlotDurationMinutes(), today.getBufferMinutes()
                ));
            }
        }

        if (generatedSlots.isEmpty()) {
            return List.of();
        }

        // Remove duplicates and sort by start time
        generatedSlots = generatedSlots.stream()
                .distinct()
                .sorted(Comparator.comparing(TimeSlotDto::getStartTime))
                .toList();

        List<ResourceBooking> bookings = bookingRepository.findActiveBookings(
                resource.getId(),
                date,
                List.of(ResourceBookingStatus.LOCKED, ResourceBookingStatus.CONFIRMED),
                LocalDateTime.now()
        );
        List<ResourceBlockedSlot> blockedSlots = blockedSlotRepository.findByResourceIdAndBlockedDateOrderByStartTimeAsc(resource.getId(), date);

        return generatedSlots.stream()
                .map(slot -> mapSlot(slot, bookings, blockedSlots))
                .toList();
    }

    private List<ResourceSlotResponse> safeBuildSlotAvailability(ResourceBookingResource resource, LocalDate date) {
        try {
            return buildSlotAvailability(resource, date);
        } catch (RuntimeException ex) {
            return List.of();
        }
    }

    private ResourceSlotResponse mapSlot(TimeSlotDto slot, List<ResourceBooking> bookings, List<ResourceBlockedSlot> blockedSlots) {
        ResourceSlotStatus status = ResourceSlotStatus.AVAILABLE;
        String label = "Available";

        for (ResourceBlockedSlot blocked : blockedSlots) {
            if (ResourceBookingOverlapUtils.overlaps(slot.getStartTime(), slot.getEndTime(), blocked.getStartTime(), blocked.getEndTime())) {
                status = ResourceSlotStatus.BLOCKED;
                label = blocked.getReason();
                break;
            }
        }

        if (status == ResourceSlotStatus.AVAILABLE) {
            for (ResourceBooking booking : bookings) {
                if (ResourceBookingOverlapUtils.overlaps(slot.getStartTime(), slot.getEndTime(), booking.getStartTime(), booking.getEndTime())) {
                    status = booking.getStatus() == ResourceBookingStatus.LOCKED ? ResourceSlotStatus.LOCKED : ResourceSlotStatus.BOOKED;
                    label = booking.getStatus() == ResourceBookingStatus.LOCKED ? "Temporarily locked" : "Booked";
                    break;
                }
            }
        }

        return ResourceSlotResponse.builder()
                .startTime(slot.getStartTime().format(TIME_FORMAT))
                .endTime(slot.getEndTime().format(TIME_FORMAT))
                .status(status)
                .label(label)
                .build();
    }

    private List<TimeSlotDto> resolveSelectedSlots(ResourceBookingResource resource, LocalDate date, LocalTime startTime, LocalTime endTime) {
        // Build the same combined slot list that the customer sees
        List<TimeSlotDto> allSlots = new ArrayList<>();

        List<ResourceAvailability> yesterdays = resolveAvailability(resource.getId(), date.minusDays(1));
        for (ResourceAvailability yesterday : yesterdays) {
            if (!Boolean.TRUE.equals(yesterday.getIsClosed()) && yesterday.getOpenTime() != null && yesterday.getCloseTime() != null) {
                allSlots.addAll(ResourceSlotGenerationUtils.generateSlotsForNextDay(
                        yesterday.getOpenTime(), yesterday.getCloseTime(),
                        yesterday.getSlotDurationMinutes(), yesterday.getBufferMinutes()));
            }
        }

        List<ResourceAvailability> todays = resolveAvailability(resource.getId(), date);
        for (ResourceAvailability today : todays) {
            if (!Boolean.TRUE.equals(today.getIsClosed()) && today.getOpenTime() != null && today.getCloseTime() != null) {
                allSlots.addAll(ResourceSlotGenerationUtils.generateSlotsForCurrentDay(
                        today.getOpenTime(), today.getCloseTime(),
                        today.getSlotDurationMinutes(), today.getBufferMinutes()));
            }
        }

        if (allSlots.isEmpty()) {
            throw new RuntimeException("Resource is unavailable on the selected date");
        }

        allSlots = allSlots.stream()
                .distinct()
                .sorted(Comparator.comparing(TimeSlotDto::getStartTime))
                .toList();

        final int reqStartMins = startTime.getHour() * 60 + startTime.getMinute();
        int tempEnd = endTime.getHour() * 60 + endTime.getMinute();
        final int reqEndMins = (tempEnd == 0 && reqStartMins > 0) ? 1440 : tempEnd;

        // Find the contiguous block of slots that exactly matches [startTime, endTime]
        List<TimeSlotDto> selected = allSlots.stream()
                .filter(slot -> {
                    int slotStartMins = slot.getStartTime().getHour() * 60 + slot.getStartTime().getMinute();
                    int slotEndMins = slot.getEndTime().getHour() * 60 + slot.getEndTime().getMinute();
                    if (slotEndMins == 0 && slotStartMins > 0) slotEndMins = 1440;
                    
                    return slotStartMins >= reqStartMins && slotEndMins <= reqEndMins;
                })
                .toList();

        if (selected.isEmpty()
                || !selected.get(0).getStartTime().equals(startTime)
                || !selected.get(selected.size() - 1).getEndTime().equals(endTime)) {
            throw new RuntimeException("Please choose valid consecutive slots");
        }

        // Verify each adjacent pair is connected (end of one == start of next)
        for (int i = 1; i < selected.size(); i++) {
            if (!selected.get(i - 1).getEndTime().equals(selected.get(i).getStartTime())) {
                throw new RuntimeException("Selected slots must be consecutive");
            }
        }

        return selected;
    }


    private void ensureNoConflicts(ResourceBookingResource resource, LocalDate bookingDate, List<TimeSlotDto> selectedSlots) {
        Map<String, ResourceSlotResponse> availableSlots = buildSlotAvailability(resource, bookingDate).stream()
                .collect(Collectors.toMap(ResourceSlotResponse::getStartTime, slot -> slot));

        for (TimeSlotDto selectedSlot : selectedSlots) {
            ResourceSlotResponse slot = availableSlots.get(selectedSlot.getStartTime().format(TIME_FORMAT));
            if (slot == null || slot.getStatus() != ResourceSlotStatus.AVAILABLE) {
                throw new RuntimeException("Slot just got taken, please select another");
            }
        }
    }

    private List<ResourceAvailability> resolveAvailability(UUID resourceId, LocalDate date) {
        List<ResourceAvailability> specificDateOverrides = availabilityRepository.findAllByResourceIdAndSpecificDateOrderByUpdatedAtDesc(resourceId, date);
        if (!specificDateOverrides.isEmpty()) {
            return specificDateOverrides;
        }

        List<ResourceAvailability> weeklyConfigs = availabilityRepository.findAllByResourceIdAndDayOfWeekAndSpecificDateIsNullOrderByUpdatedAtDesc(resourceId, date.getDayOfWeek());
        if (!weeklyConfigs.isEmpty()) {
            return weeklyConfigs;
        }

        return List.of();
    }

    private void validateBookingWindow(ResourceBookingResource resource, LocalDate date, LocalTime startTime) {
        LocalDate today = LocalDate.now();
        if (date.isBefore(today)) {
            throw new RuntimeException("Past dates are not bookable");
        }
        if (date.isAfter(today.plusDays(resource.getAdvanceBookingDays()))) {
            throw new RuntimeException("This resource can only be booked " + resource.getAdvanceBookingDays() + " days ahead");
        }
        if (startTime != null && date.isEqual(today)
                && LocalDateTime.of(date, startTime).isBefore(LocalDateTime.now().plusMinutes(resource.getSameDayCutoffMinutes()))) {
            throw new RuntimeException("This slot is past the same-day cutoff window");
        }
    }

    private int calculateRefundPercentage(ResourceBooking booking) {
        ResourceBookingResource resource = resourceRepository.findById(booking.getResourceId()).orElse(null);
        if (resource == null) {
            return 0;
        }
        Business business = businessRepository.findById(resource.getBusinessId()).orElse(null);
        if (business == null) {
            return 0;
        }
        String policy = business.getCancellationPolicyJson();
        int fullRefundHours = extractPolicyNumber(policy, "fullRefundHours", 24);
        int halfRefundHours = extractPolicyNumber(policy, "halfRefundHours", 12);
        int halfRefundPercentage = extractPolicyNumber(policy, "halfRefundPercentage", 50);

        LocalDateTime bookingStart = LocalDateTime.of(booking.getBookingDate(), booking.getStartTime());
        long hoursUntilBooking = Duration.between(LocalDateTime.now(), bookingStart).toHours();
        if (hoursUntilBooking >= fullRefundHours) {
            return 100;
        }
        if (hoursUntilBooking >= halfRefundHours) {
            return halfRefundPercentage;
        }
        return 0;
    }

    private int extractPolicyNumber(String policy, String key, int fallback) {
        if (policy == null || !policy.contains(key)) {
            return fallback;
        }
        String token = "\"" + key + "\":";
        int start = policy.indexOf(token);
        if (start < 0) {
            return fallback;
        }
        int valueStart = start + token.length();
        int valueEnd = valueStart;
        while (valueEnd < policy.length() && Character.isDigit(policy.charAt(valueEnd))) {
            valueEnd++;
        }
        try {
            return Integer.parseInt(policy.substring(valueStart, valueEnd));
        } catch (Exception ex) {
            return fallback;
        }
    }

    private ResourceBookingResource getOwnedResource(UUID resourceId) {
        ResourceBookingResource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new RuntimeException("Resource not found"));
        businessService.validateAndGetOwnedBusiness(resource.getBusinessId());
        return resource;
    }

    private ResourceBookingResource getAccessibleResource(UUID resourceId) {
        ResourceBookingResource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new RuntimeException("Resource not found"));
        businessService.validateAndGetAccessibleBusiness(resource.getBusinessId());
        return resource;
    }

    private ResourceBookingResource getPublicResource(UUID resourceId) {
        ResourceBookingResource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new RuntimeException("Resource not found"));
        if (!Boolean.TRUE.equals(resource.getIsActive())) {
            throw new RuntimeException("Resource is inactive");
        }
        return resource;
    }

    private ResourceAvailability getOwnedAvailability(UUID resourceId, UUID availabilityId) {
        ResourceAvailability availability = availabilityRepository.findById(availabilityId)
                .orElseThrow(() -> new RuntimeException("Availability config not found"));
        if (!availability.getResourceId().equals(resourceId)) {
            throw new RuntimeException("Availability config does not belong to this resource");
        }
        return availability;
    }

    private void validateResourceRequest(ResourceBookingResourceRequest request) {
        if (request.getBusinessId() == null) {
            throw new RuntimeException("Business id is required");
        }
        requireText(request.getName(), "Resource name is required");
    }

    private void validateAvailability(ResourceAvailability availability) {
        if (availability.getSpecificDate() == null && availability.getDayOfWeek() == null) {
            throw new RuntimeException("Availability must target either a day of week or a specific date");
        }
        if (!Boolean.TRUE.equals(availability.getIsClosed())) {
            if (availability.getOpenTime() == null || availability.getCloseTime() == null) {
                throw new RuntimeException("Open and close time are required");
            }
            validateTimeRange(availability.getOpenTime(), availability.getCloseTime());
            if (availability.getSlotDurationMinutes() == null || availability.getSlotDurationMinutes() <= 0) {
                throw new RuntimeException("Slot duration must be positive");
            }
        }
    }

    private void validatePricing(ResourcePricing pricing) {
        if (pricing.getPricingType() == null) {
            throw new RuntimeException("Pricing type is required");
        }
        if (pricing.getPricePerSlot() == null) {
            throw new RuntimeException("Price per slot is required");
        }
    }

    private void validateTimeRange(LocalTime start, LocalTime end) {
        if (start == null || end == null || start.equals(end)) {
            throw new RuntimeException("End time cannot be exactly the same as start time");
        }
        long duration = Duration.between(start, end).toMinutes();
        if (duration < 0) duration += 1440;
        if (duration >= 1439) {
            throw new RuntimeException("Cannot open from midnight to midnight (24 hours continuously)");
        }
    }

    private String requireText(String value, String message) {
        if (value == null || value.isBlank()) {
            throw new RuntimeException(message);
        }
        return value.trim();
    }

    private String trimToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private LocalDate parseDate(String value) {
        try {
            return LocalDate.parse(value, DATE_FORMAT);
        } catch (Exception ex) {
            throw new RuntimeException("Invalid date value");
        }
    }

    private LocalDate parseOptionalDate(String value) {
        return value == null || value.isBlank() ? null : parseDate(value);
    }

    private LocalTime parseTime(String value) {
        try {
            return LocalTime.parse(value);
        } catch (Exception ex) {
            throw new RuntimeException("Invalid time value");
        }
    }

    private LocalTime parseOptionalTime(String value) {
        return value == null || value.isBlank() ? null : parseTime(value);
    }

    private DayOfWeek parseDayOfWeek(String value) {
        try {
            return DayOfWeek.valueOf(requireText(value, "Day of week is required").toUpperCase());
        } catch (Exception ex) {
            throw new RuntimeException("Invalid day of week");
        }
    }

    private ResourceBookingPricingType parsePricingType(String value) {
        try {
            return ResourceBookingPricingType.valueOf(requireText(value, "Pricing type is required").toUpperCase());
        } catch (Exception ex) {
            throw new RuntimeException("Invalid pricing type");
        }
    }

    private BigDecimal nullableMoney(BigDecimal value) {
        return value == null ? null : value.setScale(2, RoundingMode.HALF_UP);
    }

    private int defaultIfNull(Integer value, int fallback) {
        return value == null ? fallback : value;
    }

    private String generateToken() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
    }

    private User currentUser() {
        return securityUtils.getCurrentUser();
    }

    @Transactional
    public void deleteAvailability(UUID resourceId, UUID availabilityId) {
        ResourceAvailability availability = getOwnedAvailability(resourceId, availabilityId);
        availabilityRepository.delete(availability);
    }

    private ResourceBookingResourceResponse mapResource(ResourceBookingResource resource, ResourcePricing pricing) {
        String pricingSummary = pricing == null
                ? "Pricing not configured"
                : pricing.getPricingType().name().replace('_', ' ') + " · " + pricing.getCurrency() + " " + pricing.getPricePerSlot();

        return ResourceBookingResourceResponse.builder()
                .id(resource.getId())
                .businessId(resource.getBusinessId())
                .name(resource.getName())
                .description(resource.getDescription())
                .capacity(resource.getCapacity())
                .active(resource.getIsActive())
                .advanceBookingDays(resource.getAdvanceBookingDays())
                .sameDayCutoffMinutes(resource.getSameDayCutoffMinutes())
                .pricingSummary(pricingSummary)
                .build();
    }

    private ResourceAvailabilityResponse mapAvailability(ResourceAvailability availability) {
        List<TimeSlotDto> previewSlots = Boolean.TRUE.equals(availability.getIsClosed()) || availability.getOpenTime() == null || availability.getCloseTime() == null
                ? List.of()
                : ResourceSlotGenerationUtils.generateSlots(
                        availability.getOpenTime(),
                        availability.getCloseTime(),
                        availability.getSlotDurationMinutes(),
                        availability.getBufferMinutes()
                );

        return ResourceAvailabilityResponse.builder()
                .id(availability.getId())
                .dayOfWeek(availability.getDayOfWeek() != null ? availability.getDayOfWeek().name() : null)
                .specificDate(availability.getSpecificDate() != null ? availability.getSpecificDate().format(DATE_FORMAT) : null)
                .openTime(availability.getOpenTime() != null ? availability.getOpenTime().format(TIME_FORMAT) : null)
                .closeTime(availability.getCloseTime() != null ? availability.getCloseTime().format(TIME_FORMAT) : null)
                .slotDurationMinutes(availability.getSlotDurationMinutes())
                .bufferMinutes(availability.getBufferMinutes())
                .closed(availability.getIsClosed())
                .previewSlots(previewSlots)
                .build();
    }

    private ResourcePricingResponse mapPricing(ResourcePricing pricing) {
        return ResourcePricingResponse.builder()
                .id(pricing.getId())
                .pricingType(pricing.getPricingType().name())
                .pricePerSlot(pricing.getPricePerSlot())
                .peakPrice(pricing.getPeakPrice())
                .peakStartTime(pricing.getPeakStartTime() != null ? pricing.getPeakStartTime().format(TIME_FORMAT) : null)
                .peakEndTime(pricing.getPeakEndTime() != null ? pricing.getPeakEndTime().format(TIME_FORMAT) : null)
                .weekendPrice(pricing.getWeekendPrice())
                .weekdayPrice(pricing.getWeekdayPrice())
                .currency(pricing.getCurrency())
                .discountTwoSlotPercentage(pricing.getDiscountTwoSlotPercentage())
                .discountFourSlotPercentage(pricing.getDiscountFourSlotPercentage())
                .build();
    }

    private ResourceBlockedSlotResponse mapBlocked(ResourceBlockedSlot block) {
        return ResourceBlockedSlotResponse.builder()
                .id(block.getId())
                .blockedDate(block.getBlockedDate().format(DATE_FORMAT))
                .startTime(block.getStartTime().format(TIME_FORMAT))
                .endTime(block.getEndTime().format(TIME_FORMAT))
                .reason(block.getReason())
                .build();
    }

    private ResourceBookingResponse mapBooking(ResourceBooking booking) {
        ResourceBookingResource resource = resourceRepository.findById(booking.getResourceId()).orElse(null);
        Customer customer = customerRepository.findById(booking.getCustomerId()).orElse(null);
        return mapBookingWithContext(booking, resource, customer);
    }

    private ResourceBookingResponse mapBookingWithContext(ResourceBooking booking, ResourceBookingResource resource, Customer customer) {
        return ResourceBookingResponse.builder()
                .id(booking.getId())
                .resourceId(booking.getResourceId())
                .resourceName(resource != null ? resource.getName() : "Unknown")
                .customerId(booking.getCustomerId())
                .customerName(customer != null ? customer.getName() : "Unknown")
                .customerPhone(customer != null ? customer.getPhoneNumber() : null)
                .bookingDate(booking.getBookingDate().format(DATE_FORMAT))
                .startTime(booking.getStartTime().format(TIME_FORMAT))
                .endTime(booking.getEndTime().format(TIME_FORMAT))
                .durationMinutes(booking.getDurationMinutes())
                .totalSlots(booking.getTotalSlots())
                .totalAmount(booking.getTotalAmount())
                .status(booking.getStatus() != null ? booking.getStatus().name() : null)
                .paymentStatus(booking.getPaymentStatus() != null ? booking.getPaymentStatus().name() : null)
                .paymentReference(booking.getPaymentReference())
                .lockExpiresAt(booking.getLockExpiresAt() != null ? booking.getLockExpiresAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME) : null)
                .bookingToken(booking.getBookingToken())
                .qrCodeUrl(booking.getQrCodeUrl())
                .cancellationReason(booking.getCancellationReason())
                .cancelledAt(booking.getCancelledAt() != null ? booking.getCancelledAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME) : null)
                .createdAt(booking.getCreatedAt() != null ? booking.getCreatedAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME) : null)
                .build();
    }
}
