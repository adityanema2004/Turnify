package in.turnify.turnify_backend.service;

import in.turnify.turnify_backend.dto.QueueItemResponse;
import in.turnify.turnify_backend.dto.ServiceSummaryDto;
import in.turnify.turnify_backend.model.*;
import in.turnify.turnify_backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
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
    private final BusinessService businessService;

    /* ==========================================================
       GET OR CREATE TODAY QUEUE (Ownership Enforced)
       ========================================================== */

    @Transactional
    public Queue getOrCreateTodayQueue(UUID businessId) {

        businessService.validateAndGetBusiness(businessId);

        try {
            return queueRepository
                    .findByBusinessIdAndQueueDate(businessId, LocalDate.now())
                    .orElseGet(() -> {

                        // 🔥 Reset all resources when new day's queue is created
                        resourceRepository.resetResourcesToAvailable(businessId);

                        return queueRepository.save(
                                Queue.builder()
                                        .businessId(businessId)
                                        .queueDate(LocalDate.now())
                                        .status(QueueStatus.ACTIVE)
                                        .build()
                        );
                    });
        } catch (DataIntegrityViolationException ex) {
            return queueRepository
                    .findByBusinessIdAndQueueDate(businessId, LocalDate.now())
                    .orElseThrow(() ->
                            new RuntimeException("Failed to create or fetch today's queue"));
        }
    }

    /* ==========================================================
       JOIN QUEUE (Public Operation)
       ========================================================== */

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

        boolean alreadyInQueue =
                queueItemRepository.existsByQueueIdAndCustomerIdAndStatusIn(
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

        // 🔒 Ensure services belong to same business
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
                            .build()
            );
        }

        calculateEstimatedStartTime(queueItem);
        return queueItem;
    }

    /* ==========================================================
       SERVE NEXT CUSTOMER (Ownership Enforced)
       ========================================================== */

    @Transactional
    public QueueItem serveNextCustomer(UUID queueId, UUID resourceId) {

        Queue queue = queueRepository.findById(queueId)
                .orElseThrow(() -> new RuntimeException("Queue not found"));

        businessService.validateAndGetBusiness(queue.getBusinessId());

        Resource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new RuntimeException("Resource not found"));

        if (!resource.getBusinessId().equals(queue.getBusinessId())) {
            throw new RuntimeException("Resource does not belong to this business");
        }

        if (resource.getStatus() != ResourceStatus.AVAILABLE) {
            throw new RuntimeException("Resource is busy");
        }

        List<QueueItem> waitingItems =
                queueItemRepository.findByQueueIdAndStatusOrderByQueuePosition(
                        queueId,
                        QueueItemStatus.WAITING
                );

        if (waitingItems.isEmpty()) {
            throw new IllegalStateException("No customers waiting");
        }

        QueueItem next = waitingItems.get(0);

        next.setAssignedResourceId(resourceId);
        next.setStatus(QueueItemStatus.SERVING);
        next.setServedAt(LocalDateTime.now());

        resource.setStatus(ResourceStatus.BUSY);
        resourceRepository.save(resource);

        return queueItemRepository.save(next);
    }

    /* ==========================================================
       COMPLETE QUEUE ITEM (Ownership Enforced)
       ========================================================== */

    @Transactional
    public void completeQueueItem(UUID queueItemId, QueueItemStatus finalStatus) {

        QueueItem item = queueItemRepository.findById(queueItemId)
                .orElseThrow(() -> new RuntimeException("Queue item not found"));

        Queue queue = queueRepository.findById(item.getQueueId())
                .orElseThrow(() -> new RuntimeException("Queue not found"));

        businessService.validateAndGetBusiness(queue.getBusinessId());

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
        queueItemRepository.save(item);
    }

    /* ==========================================================
       GET QUEUE ITEMS (Ownership Enforced)
       ========================================================== */

    @Transactional(readOnly = true)
    public List<QueueItemResponse> getQueueItems(UUID queueId) {

        Queue queue = queueRepository.findById(queueId)
                .orElseThrow(() -> new RuntimeException("Queue not found"));

        businessService.validateAndGetBusiness(queue.getBusinessId());

        return queueItemRepository
                .findByQueueIdOrderByQueuePosition(queueId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    /* ==========================================================
       GET SINGLE QUEUE ITEM (Public View)
       ========================================================== */

    @Transactional(readOnly = true)
    public QueueItemResponse getQueueItem(UUID queueItemId) {

        QueueItem item = queueItemRepository.findById(queueItemId)
                .orElseThrow(() -> new RuntimeException("Queue item not found"));

        return mapToResponse(item);
    }

    /* ==========================================================
       PRIVATE HELPERS
       ========================================================== */

    private void calculateEstimatedStartTime(QueueItem currentItem) {

        List<QueueItem> queueItems =
                queueItemRepository.findByQueueIdOrderByQueuePosition(
                        currentItem.getQueueId()
                );

        int totalMinutes = 0;

        for (QueueItem item : queueItems) {

            if (item.getQueuePosition() < currentItem.getQueuePosition()) {

                List<QueueItemService> mappings =
                        queueItemServiceRepository.findByQueueItemId(
                                item.getQueueItemId()
                        );

                for (QueueItemService mapping : mappings) {

                    totalMinutes += serviceRepository.findById(mapping.getServiceId())
                            .map(in.turnify.turnify_backend.model.Service::getAverageDuration)
                            .orElse(0);
                }
            }
        }

        currentItem.setEstimatedStartTime(
                LocalDateTime.now().plusMinutes(totalMinutes)
        );

        queueItemRepository.save(currentItem);
    }

    private QueueItemResponse mapToResponse(QueueItem item) {

        Customer customer = customerRepository
                .findById(item.getCustomerId())
                .orElse(null);

        List<ServiceSummaryDto> services =
                queueItemServiceRepository.findByQueueItemId(item.getQueueItemId())
                        .stream()
                        .map(mapping ->
                                serviceRepository.findById(mapping.getServiceId())
                                        .map(service -> ServiceSummaryDto.builder()
                                                .serviceId(service.getServiceId())
                                                .serviceName(service.getServiceName())
                                                .duration(service.getAverageDuration())
                                                .build()
                                        )
                                        .orElse(null)
                        )
                        .filter(s -> s != null)
                        .toList();

        int totalDuration = services.stream()
                .mapToInt(ServiceSummaryDto::getDuration)
                .sum();

        return QueueItemResponse.builder()
                .queueItemId(item.getQueueItemId())
                .queuePosition(item.getQueuePosition())
                .status(item.getStatus())
                .estimatedStartTime(item.getEstimatedStartTime())
                .joinedAt(item.getJoinedAt())
                .servedAt(item.getServedAt())
                .assignedResourceId(item.getAssignedResourceId())
                .customerId(item.getCustomerId())
                .customerName(customer != null ? customer.getName() : "Unknown")
                .customerPhone(customer != null ? customer.getPhoneNumber() : null)
                .services(services)
                .totalServiceDuration(totalDuration)
                .build();
    }
    @Transactional(readOnly = true)
    public Queue getTodayQueuePublic(UUID businessId) {

        return queueRepository
                .findByBusinessIdAndQueueDate(businessId, LocalDate.now())
                .orElseThrow(() -> new RuntimeException("Queue not started yet"));
    }

}
