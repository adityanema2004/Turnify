package in.turnify.turnify_backend.controller;

import in.turnify.turnify_backend.dto.QueueItemResponse;
import in.turnify.turnify_backend.model.Queue;
import in.turnify.turnify_backend.model.QueueItem;
import in.turnify.turnify_backend.model.QueueItemStatus;
import in.turnify.turnify_backend.service.QueueService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
@RestController
@RequestMapping("/api/queues")
@RequiredArgsConstructor
public class QueueController {

    private final QueueService queueService;

    @PostMapping("/business/{businessId}/today")
    public Queue getOrCreateTodayQueue(@PathVariable UUID businessId){
        return queueService.getOrCreateTodayQueue(businessId);
    }

    // ✅ PUBLIC — customers fetch today's queue without auth
    @GetMapping("/business/{businessId}/today/public")
    public Queue getTodayQueuePublic(@PathVariable UUID businessId){
        return queueService.getTodayQueuePublic(businessId);
    }

    @PostMapping("/{queueId}/join")
    public QueueItem joinQueue(
            @PathVariable UUID queueId,
            @RequestParam UUID customerId,
            @RequestBody List<UUID> serviceIds
    ){
        return queueService.joinQueue(queueId,customerId,serviceIds);
    }

    @GetMapping("/{queueId}/items")
    public List<QueueItemResponse> getQueueItems(@PathVariable UUID queueId){
        return queueService.getQueueItems(queueId);
    }

    @PostMapping("/{queueId}/serve-next")
    public QueueItem serveNextCustomer(
            @PathVariable UUID queueId,
            @RequestParam UUID resourceId
    ){
        return queueService.serveNextCustomer(queueId,resourceId);
    }

    // ✅ PUBLIC CUSTOMER TRACKING
    @GetMapping("/queue-items/{queueItemId}")
    public QueueItemResponse getQueueItem(
            @PathVariable UUID queueItemId
    ){
        return queueService.getQueueItem(queueItemId);
    }
}
