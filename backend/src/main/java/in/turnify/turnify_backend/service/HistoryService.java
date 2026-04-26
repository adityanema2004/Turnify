package in.turnify.turnify_backend.service;

import in.turnify.turnify_backend.dto.HistoryEntryDto;
import in.turnify.turnify_backend.dto.HistoryResponse;
import in.turnify.turnify_backend.dto.ServiceSummaryDto;
import in.turnify.turnify_backend.model.Business;
import in.turnify.turnify_backend.model.BusinessEngineType;
import in.turnify.turnify_backend.model.Customer;
import in.turnify.turnify_backend.model.Queue;
import in.turnify.turnify_backend.model.QueueItem;
import in.turnify.turnify_backend.model.QueueItemService;
import in.turnify.turnify_backend.model.QueueItemStatus;
import in.turnify.turnify_backend.repository.CustomerRepository;
import in.turnify.turnify_backend.repository.QueueItemRepository;
import in.turnify.turnify_backend.repository.QueueItemServiceRepository;
import in.turnify.turnify_backend.repository.QueueRepository;
import in.turnify.turnify_backend.repository.ServiceRepository;
import in.turnify.turnify_backend.resourcebooking.model.ResourceBooking;
import in.turnify.turnify_backend.resourcebooking.model.ResourceBookingStatus;
import in.turnify.turnify_backend.resourcebooking.repository.ResourceBookingRepository;
import in.turnify.turnify_backend.resourcebooking.repository.ResourceBookingResourceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class HistoryService {

    private final BusinessService businessService;
    private final QueueRepository queueRepository;
    private final QueueItemRepository queueItemRepository;
    private final QueueItemServiceRepository queueItemServiceRepository;
    private final ServiceRepository serviceRepository;
    private final CustomerRepository customerRepository;
    private final ResourceBookingRepository resourceBookingRepository;
    private final ResourceBookingResourceRepository resourceBookingResourceRepository;

    @Transactional(readOnly = true)
    public HistoryResponse getHistory(LocalDate fromDate, LocalDate toDate) {
        Business business = getAccessibleBusiness();

        LocalDate resolvedTo = toDate != null ? toDate : LocalDate.now();
        LocalDate resolvedFrom = fromDate != null ? fromDate : resolvedTo.minusDays(29);

        if (resolvedFrom.isAfter(resolvedTo)) {
            throw new RuntimeException("From date must be before to date");
        }

        // Route to the correct history source based on engine type
        if (BusinessEngineType.RESOURCE.equals(business.getEngineType())) {
            return getResourceBookingHistory(business, resolvedFrom, resolvedTo);
        } else {
            return getQueueHistory(business, resolvedFrom, resolvedTo);
        }
    }

    /** Resolves the current user's accessible business (works for both owners and staff) */
    private Business getAccessibleBusiness() {
        try {
            return businessService.getOwnedBusinessForCurrentUser();
        } catch (Exception ex) {
            // Staff users: fall back to the business they are assigned to
            return businessService.getStaffBusiness();
        }
    }

    // ─── Queue-based history ──────────────────────────────────────────────────

    private HistoryResponse getQueueHistory(Business business, LocalDate resolvedFrom, LocalDate resolvedTo) {
        List<Queue> queues = queueRepository.findByBusinessIdAndQueueDateBetween(
                business.getBusinessId(),
                resolvedFrom,
                resolvedTo
        );

        if (queues.isEmpty()) {
            return HistoryResponse.builder()
                    .fromDate(resolvedFrom)
                    .toDate(resolvedTo)
                    .customerCount(0)
                    .totalEarnings(BigDecimal.ZERO)
                    .entries(List.of())
                    .build();
        }

        List<HistoryEntryDto> entries = queueItemRepository
                .findByQueueIdInAndStatusOrderByCompletedAtDesc(
                        queues.stream().map(Queue::getQueueId).toList(),
                        QueueItemStatus.COMPLETED
                )
                .stream()
                .map(this::mapQueueEntry)
                .toList();

        BigDecimal totalEarnings = entries.stream()
                .map(HistoryEntryDto::getTotalCost)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return HistoryResponse.builder()
                .fromDate(resolvedFrom)
                .toDate(resolvedTo)
                .customerCount(entries.size())
                .totalEarnings(totalEarnings)
                .entries(entries)
                .build();
    }

    private HistoryEntryDto mapQueueEntry(QueueItem item) {
        Customer customer = customerRepository.findById(item.getCustomerId()).orElse(null);

        List<ServiceSummaryDto> services = queueItemServiceRepository.findByQueueItemId(item.getQueueItemId())
                .stream()
                .map(this::mapServiceSummary)
                .toList();

        BigDecimal totalCost = services.stream()
                .map(ServiceSummaryDto::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return HistoryEntryDto.builder()
                .queueItemId(item.getQueueItemId())
                .customerName(customer != null ? customer.getName() : "Unknown")
                .customerPhone(customer != null ? customer.getPhoneNumber() : null)
                .completedAt(item.getCompletedAt())
                .totalCost(totalCost)
                .services(services)
                .bookingType("QUEUE")
                .build();
    }

    private ServiceSummaryDto mapServiceSummary(QueueItemService mapping) {
        return serviceRepository.findById(mapping.getServiceId())
                .map(service -> ServiceSummaryDto.builder()
                        .serviceId(service.getServiceId())
                        .serviceName(service.getServiceName())
                        .duration(service.getAverageDuration())
                        .price(mapping.getPriceSnapshot() != null ? mapping.getPriceSnapshot() : BigDecimal.ZERO)
                        .build())
                .orElse(ServiceSummaryDto.builder()
                        .serviceId(mapping.getServiceId())
                        .serviceName("Unknown Service")
                        .duration(0)
                        .price(mapping.getPriceSnapshot() != null ? mapping.getPriceSnapshot() : BigDecimal.ZERO)
                        .build());
    }

    // ─── Resource-booking history ─────────────────────────────────────────────

    private HistoryResponse getResourceBookingHistory(Business business, LocalDate resolvedFrom, LocalDate resolvedTo) {
        // Collect all resource IDs for this business
        List<UUID> resourceIds = resourceBookingResourceRepository
                .findByBusinessIdOrderByNameAsc(business.getBusinessId())
                .stream()
                .map(r -> r.getId())
                .toList();

        if (resourceIds.isEmpty()) {
            return HistoryResponse.builder()
                    .fromDate(resolvedFrom)
                    .toDate(resolvedTo)
                    .customerCount(0)
                    .totalEarnings(BigDecimal.ZERO)
                    .entries(List.of())
                    .build();
        }

        // Fetch all CONFIRMED + COMPLETED bookings in the date range
        List<ResourceBooking> bookings = resourceBookingRepository
                .findCompletedBookingsByResourceIdsAndDateRange(resourceIds, resolvedFrom, resolvedTo);

        List<HistoryEntryDto> entries = bookings.stream()
                .map(this::mapResourceBookingEntry)
                .toList();

        BigDecimal totalEarnings = entries.stream()
                .map(HistoryEntryDto::getTotalCost)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return HistoryResponse.builder()
                .fromDate(resolvedFrom)
                .toDate(resolvedTo)
                .customerCount(entries.size())
                .totalEarnings(totalEarnings)
                .entries(entries)
                .build();
    }

    private HistoryEntryDto mapResourceBookingEntry(ResourceBooking booking) {
        Customer customer = customerRepository.findById(booking.getCustomerId()).orElse(null);

        // Build a synthetic "service" entry representing the slot booking
        String resourceName = resourceBookingResourceRepository.findById(booking.getResourceId())
                .map(r -> r.getName())
                .orElse("Unknown Resource");

        String timeLabel = booking.getStartTime() + " – " + booking.getEndTime();

        ServiceSummaryDto slotSummary = ServiceSummaryDto.builder()
                .serviceId(booking.getResourceId())
                .serviceName(resourceName + " (" + timeLabel + ")")
                .duration(booking.getDurationMinutes() != null ? booking.getDurationMinutes() : 0)
                .price(booking.getTotalAmount() != null ? booking.getTotalAmount() : BigDecimal.ZERO)
                .build();

        LocalDateTime completedAt = booking.getUpdatedAt() != null ? booking.getUpdatedAt() : booking.getCreatedAt();

        return HistoryEntryDto.builder()
                .queueItemId(booking.getId())
                .customerName(customer != null ? customer.getName() : "Unknown")
                .customerPhone(customer != null ? customer.getPhoneNumber() : null)
                .completedAt(completedAt)
                .totalCost(booking.getTotalAmount() != null ? booking.getTotalAmount() : BigDecimal.ZERO)
                .services(List.of(slotSummary))
                .bookingType("RESOURCE")
                .bookingToken(booking.getBookingToken())
                .bookingDate(booking.getBookingDate() != null ? booking.getBookingDate().toString() : null)
                .build();
    }
}
