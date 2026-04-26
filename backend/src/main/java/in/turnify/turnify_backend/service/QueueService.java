package in.turnify.turnify_backend.service;

import in.turnify.turnify_backend.dto.QueueItemPreferenceRequest;
import in.turnify.turnify_backend.dto.QueueItemResponse;
import in.turnify.turnify_backend.dto.ServiceSummaryDto;
import in.turnify.turnify_backend.model.Customer;
import in.turnify.turnify_backend.model.Queue;
import in.turnify.turnify_backend.model.QueueItem;
import in.turnify.turnify_backend.model.QueueItemService;
import in.turnify.turnify_backend.model.QueueItemStatus;
import in.turnify.turnify_backend.model.QueueStatus;
import in.turnify.turnify_backend.model.Resource;
import in.turnify.turnify_backend.model.ResourceStatus;
import in.turnify.turnify_backend.repository.CustomerRepository;
import in.turnify.turnify_backend.repository.BusinessRepository;
import in.turnify.turnify_backend.repository.QueueItemRepository;
import in.turnify.turnify_backend.repository.QueueItemServiceRepository;
import in.turnify.turnify_backend.repository.QueueRepository;
import in.turnify.turnify_backend.repository.ResourceRepository;
import in.turnify.turnify_backend.repository.ServiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class QueueService {

    private final QueueRepository queueRepository;
    private final QueueItemRepository queueItemRepository;
    private final QueueItemServiceRepository queueItemServiceRepository;
    private final ServiceRepository serviceRepository;
    private final ResourceRepository resourceRepository;
    private final CustomerRepository customerRepository;
    private final BusinessRepository businessRepository;
    private final BusinessService businessService;

    @Transactional
    public Queue getOrCreateTodayQueue(UUID businessId) {
        return getOrCreateQueueForDate(businessId, LocalDate.now());
    }

    @Transactional
    public Queue getOrCreateQueueForDate(UUID businessId, LocalDate queueDate) {
        businessService.validateAndGetAccessibleBusiness(businessId);
        LocalDate targetDate = normalizeQueueDate(queueDate);

        try {
            return queueRepository
                    .findByBusinessIdAndQueueDate(businessId, targetDate)
                    .orElseGet(() -> {
                        if (targetDate.equals(LocalDate.now())) {
                            resourceRepository.resetResourcesToAvailable(businessId);
                        }

                        return queueRepository.save(
                                Queue.builder()
                                        .businessId(businessId)
                                        .queueDate(targetDate)
                                        .status(QueueStatus.ACTIVE)
                                        .build()
                        );
                    });
        } catch (DataIntegrityViolationException ex) {
            return queueRepository
                    .findByBusinessIdAndQueueDate(businessId, targetDate)
                    .orElseThrow(() -> new RuntimeException("Failed to create or fetch the queue"));
        }
    }

    @Transactional
    public QueueItem joinQueue(UUID queueId, UUID customerId, List<UUID> serviceIds) {

        Queue queue = queueRepository.findById(queueId)
                .orElseThrow(() -> new RuntimeException("Queue not found"));

        if (queue.getStatus() != QueueStatus.ACTIVE) {
            throw new RuntimeException("Queue is not active");
        }

        customerRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        if (serviceIds == null || serviceIds.isEmpty()) {
            throw new RuntimeException("At least one service must be selected");
        }

        boolean alreadyInQueue = queueItemRepository.existsByQueueIdAndCustomerIdAndStatusIn(
                queueId,
                customerId,
                List.of(QueueItemStatus.WAITING, QueueItemStatus.SERVING)
        );

        if (alreadyInQueue) {
            throw new RuntimeException("Customer already in queue");
        }

        int nextPosition = queueItemRepository.findMaxPosition(queueId) + 1;

        QueueItem queueItem = QueueItem.builder()
                .queueId(queueId)
                .customerId(customerId)
                .queuePosition(nextPosition)
                .status(QueueItemStatus.WAITING)
                .build();

        try {
            queueItem = queueItemRepository.save(queueItem);
        } catch (DataIntegrityViolationException ex) {
            throw new RuntimeException("Customer already in queue");
        }

        for (UUID serviceId : serviceIds) {
            in.turnify.turnify_backend.model.Service service = serviceRepository.findById(serviceId)
                    .orElseThrow(() -> new RuntimeException("Service not found"));

            if (service.getActive() == null || !service.getActive()) {
                throw new RuntimeException("Service is not available");
            }

            if (!service.getBusinessId().equals(queue.getBusinessId())) {
                throw new RuntimeException("Invalid service selection");
            }

            queueItemServiceRepository.save(
                    QueueItemService.builder()
                            .queueItemId(queueItem.getQueueItemId())
                            .serviceId(serviceId)
                            .priceSnapshot(service.getPrice() != null ? service.getPrice() : BigDecimal.ZERO)
                            .build()
            );
        }

        calculateEstimatedStartTime(queue, queueItem);
        return queueItem;
    }

    @Transactional
    public QueueItem serveNextCustomer(UUID queueId, UUID resourceId) {
        Queue queue = queueRepository.findById(queueId)
                .orElseThrow(() -> new RuntimeException("Queue not found"));

        businessService.validateAndGetAccessibleBusiness(queue.getBusinessId());

        Resource resource = validateServingResource(queue.getBusinessId(), resourceId);

        List<QueueItem> waitingItems = queueItemRepository.findByQueueIdAndStatusOrderByQueuePosition(
                queueId,
                QueueItemStatus.WAITING
        );

        QueueItem next = selectEligibleWaitingItem(waitingItems, resourceId);

        if (next == null) {
            throw new IllegalStateException("No waiting customer can be served by the selected resource");
        }

        return startServing(resource, next);
    }

    @Transactional
    public QueueItem serveSelectedCustomer(UUID queueId, UUID queueItemId, UUID resourceId) {
        Queue queue = queueRepository.findById(queueId)
                .orElseThrow(() -> new RuntimeException("Queue not found"));

        businessService.validateAndGetAccessibleBusiness(queue.getBusinessId());

        Resource resource = validateServingResource(queue.getBusinessId(), resourceId);

        QueueItem item = queueItemRepository.findById(queueItemId)
                .orElseThrow(() -> new RuntimeException("Queue item not found"));

        if (!item.getQueueId().equals(queueId)) {
            throw new RuntimeException("Queue item does not belong to this queue");
        }

        if (item.getStatus() != QueueItemStatus.WAITING) {
            throw new RuntimeException("Selected customer is not waiting");
        }

        if (item.getPreferredResourceId() != null &&
                !item.getPreferredResourceId().equals(resourceId)) {
            throw new RuntimeException("Selected customer is waiting for a different resource");
        }

        return startServing(resource, item);
    }

    @Transactional
    public void completeQueueItem(UUID queueItemId, QueueItemStatus finalStatus) {

        QueueItem item = queueItemRepository.findById(queueItemId)
                .orElseThrow(() -> new RuntimeException("Queue item not found"));

        Queue queue = queueRepository.findById(item.getQueueId())
                .orElseThrow(() -> new RuntimeException("Queue not found"));

        businessService.validateAndGetAccessibleBusiness(queue.getBusinessId());

        if (item.getStatus() != QueueItemStatus.SERVING) {
            throw new RuntimeException("Queue item is not being served");
        }

        if (finalStatus != QueueItemStatus.COMPLETED &&
                finalStatus != QueueItemStatus.NO_SHOW) {
            throw new RuntimeException("Invalid completion status");
        }

        if (item.getAssignedResourceId() != null) {
            Resource resource = resourceRepository.findById(item.getAssignedResourceId())
                    .orElseThrow(() -> new RuntimeException("Resource not found"));

            resource.setStatus(ResourceStatus.AVAILABLE);
            resourceRepository.save(resource);
        }

        item.setStatus(finalStatus);
        item.setCompletedAt(finalStatus == QueueItemStatus.COMPLETED ? LocalDateTime.now() : null);
        queueItemRepository.save(item);
    }

    @Transactional(readOnly = true)
    public List<QueueItemResponse> getQueueItems(UUID queueId) {
        Queue queue = queueRepository.findById(queueId)
                .orElseThrow(() -> new RuntimeException("Queue not found"));

        businessService.validateAndGetAccessibleBusiness(queue.getBusinessId());

        return queueItemRepository
                .findByQueueIdOrderByQueuePosition(queueId)
                .stream()
                .map(this::mapToResponse)
                .sorted(Comparator
                        .comparing((QueueItemResponse item) -> item.getStatus() != QueueItemStatus.SERVING)
                        .thenComparing((QueueItemResponse item) -> !Boolean.TRUE.equals(item.getUrgent()))
                        .thenComparing(QueueItemResponse::getQueuePosition))
                .toList();
    }

    @Transactional(readOnly = true)
    public QueueItemResponse getQueueItem(UUID queueItemId) {
        QueueItem item = queueItemRepository.findById(queueItemId)
                .orElseThrow(() -> new RuntimeException("Queue item not found"));

        return mapToResponse(item);
    }

    @Transactional
    public QueueItemResponse updateUrgency(UUID queueItemId, boolean urgent) {
        QueueItem item = queueItemRepository.findById(queueItemId)
                .orElseThrow(() -> new RuntimeException("Queue item not found"));

        Queue queue = queueRepository.findById(item.getQueueId())
                .orElseThrow(() -> new RuntimeException("Queue not found"));

        businessService.validateAndGetAccessibleBusiness(queue.getBusinessId());

        if (item.getStatus() != QueueItemStatus.WAITING) {
            throw new RuntimeException("Only waiting customers can be marked urgent");
        }

        item.setUrgent(urgent);
        return mapToResponse(queueItemRepository.save(item));
    }

    @Transactional
    public QueueItemResponse updatePreferredResource(UUID queueItemId, QueueItemPreferenceRequest request) {
        QueueItem item = queueItemRepository.findById(queueItemId)
                .orElseThrow(() -> new RuntimeException("Queue item not found"));

        Queue queue = queueRepository.findById(item.getQueueId())
                .orElseThrow(() -> new RuntimeException("Queue not found"));

        businessService.validateAndGetAccessibleBusiness(queue.getBusinessId());

        if (item.getStatus() != QueueItemStatus.WAITING) {
            throw new RuntimeException("Preferred resource can be changed only while the customer is waiting");
        }

        UUID preferredResourceId = request.getPreferredResourceId();

        if (preferredResourceId != null) {
            Resource resource = resourceRepository.findById(preferredResourceId)
                    .orElseThrow(() -> new RuntimeException("Preferred resource not found"));

            if (!resource.getBusinessId().equals(queue.getBusinessId())) {
                throw new RuntimeException("Preferred resource does not belong to this business");
            }
        }

        item.setPreferredResourceId(preferredResourceId);
        return mapToResponse(queueItemRepository.save(item));
    }

    private void calculateEstimatedStartTime(Queue queue, QueueItem currentItem) {
        if (!queue.getQueueDate().equals(LocalDate.now())) {
            currentItem.setEstimatedStartTime(null);
            queueItemRepository.save(currentItem);
            return;
        }

        List<QueueItem> queueItems = queueItemRepository.findByQueueIdOrderByQueuePosition(
                currentItem.getQueueId()
        );

        int totalMinutes = 0;

        for (QueueItem item : queueItems) {
            if (item.getQueuePosition() < currentItem.getQueuePosition()) {
                List<QueueItemService> mappings = queueItemServiceRepository.findByQueueItemId(item.getQueueItemId());

                for (QueueItemService mapping : mappings) {
                    totalMinutes += serviceRepository.findById(mapping.getServiceId())
                            .map(in.turnify.turnify_backend.model.Service::getAverageDuration)
                            .orElse(0);
                }
            }
        }

        currentItem.setEstimatedStartTime(LocalDateTime.now().plusMinutes(totalMinutes));
        queueItemRepository.save(currentItem);
    }

    private QueueItemResponse mapToResponse(QueueItem item) {
        Customer customer = customerRepository.findById(item.getCustomerId()).orElse(null);
        Queue queue = queueRepository.findById(item.getQueueId()).orElse(null);

        List<ServiceSummaryDto> services = queueItemServiceRepository.findByQueueItemId(item.getQueueItemId())
                .stream()
                .map(mapping -> serviceRepository.findById(mapping.getServiceId())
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
                                .build()))
                .toList();

        int totalDuration = services.stream().mapToInt(ServiceSummaryDto::getDuration).sum();
        BigDecimal totalCost = services.stream()
                .map(ServiceSummaryDto::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return QueueItemResponse.builder()
                .queueItemId(item.getQueueItemId())
                .queuePosition(item.getQueuePosition())
                .status(item.getStatus())
                .queueDate(queue != null ? queue.getQueueDate() : null)
                .estimatedStartTime(item.getEstimatedStartTime())
                .joinedAt(item.getJoinedAt())
                .servedAt(item.getServedAt())
                .completedAt(item.getCompletedAt())
                .urgent(item.getUrgent())
                .preferredResourceId(item.getPreferredResourceId())
                .assignedResourceId(item.getAssignedResourceId())
                .customerId(item.getCustomerId())
                .customerName(customer != null ? customer.getName() : "Unknown")
                .customerPhone(customer != null ? customer.getPhoneNumber() : null)
                .services(services)
                .totalServiceDuration(totalDuration)
                .totalCost(totalCost)
                .build();
    }

    @Transactional(readOnly = true)
    public Queue getTodayQueuePublic(UUID businessId) {
        return getQueuePublic(businessId, LocalDate.now());
    }

    @Transactional
    public Queue getQueuePublic(UUID businessId, LocalDate queueDate) {
        LocalDate targetDate = normalizeQueueDate(queueDate);
        validateBusinessExists(businessId);

        if (targetDate.isAfter(LocalDate.now())) {
            return queueRepository
                    .findByBusinessIdAndQueueDate(businessId, targetDate)
                    .orElseGet(() -> queueRepository.save(
                            Queue.builder()
                                    .businessId(businessId)
                                    .queueDate(targetDate)
                                    .status(QueueStatus.ACTIVE)
                                    .build()
                    ));
        }

        return queueRepository
                .findByBusinessIdAndQueueDate(businessId, targetDate)
                .orElseThrow(() -> new RuntimeException("Queue not started yet"));
    }

    private LocalDate normalizeQueueDate(LocalDate queueDate) {
        LocalDate targetDate = queueDate != null ? queueDate : LocalDate.now();

        if (targetDate.isBefore(LocalDate.now())) {
            throw new RuntimeException("Appointment date cannot be in the past");
        }

        return targetDate;
    }

    private void validateBusinessExists(UUID businessId) {
        if (!businessRepository.existsById(businessId)) {
            throw new RuntimeException("Business not found");
        }
    }

    private QueueItem selectEligibleWaitingItem(List<QueueItem> waitingItems, UUID resourceId) {
        if (waitingItems.isEmpty()) {
            throw new IllegalStateException("No customers waiting");
        }

        return waitingItems.stream()
                .filter(item -> item.getPreferredResourceId() == null ||
                        item.getPreferredResourceId().equals(resourceId))
                .sorted(Comparator
                        .comparing((QueueItem item) -> !Boolean.TRUE.equals(item.getUrgent()))
                        .thenComparing(QueueItem::getQueuePosition))
                .findFirst()
                .orElse(null);
    }

    private Resource validateServingResource(UUID businessId, UUID resourceId) {
        Resource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new RuntimeException("Resource not found"));

        if (!resource.getBusinessId().equals(businessId)) {
            throw new RuntimeException("Resource does not belong to this business");
        }

        if (resource.getStatus() != ResourceStatus.AVAILABLE) {
            throw new RuntimeException("Resource is busy");
        }

        return resource;
    }

    private QueueItem startServing(Resource resource, QueueItem item) {
        item.setAssignedResourceId(resource.getResourceId());
        item.setStatus(QueueItemStatus.SERVING);
        item.setServedAt(LocalDateTime.now());
        item.setUrgent(false);

        resource.setStatus(ResourceStatus.BUSY);
        resourceRepository.save(resource);

        return queueItemRepository.save(item);
    }
}
