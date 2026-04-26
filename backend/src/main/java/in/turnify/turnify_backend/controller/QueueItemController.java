package in.turnify.turnify_backend.controller;

import in.turnify.turnify_backend.dto.QueueItemPreferenceRequest;
import in.turnify.turnify_backend.dto.QueueItemResponse;
import in.turnify.turnify_backend.model.QueueItemStatus;
import in.turnify.turnify_backend.service.QueueService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/queue-items")
@RequiredArgsConstructor
public class QueueItemController {

    private final QueueService queueService;

    @GetMapping("/{queueItemId}")
    public QueueItemResponse getQueueItem(@PathVariable UUID queueItemId) {
        return queueService.getQueueItem(queueItemId);
    }

    @PutMapping("/{queueItemId}/complete")
    public void completeQueueItem(
            @PathVariable UUID queueItemId,
            @RequestParam QueueItemStatus status
    ) {
        queueService.completeQueueItem(queueItemId, status);
    }

    @PutMapping("/{queueItemId}/urgent")
    public QueueItemResponse updateUrgency(
            @PathVariable UUID queueItemId,
            @RequestParam boolean urgent
    ) {
        return queueService.updateUrgency(queueItemId, urgent);
    }

    @PutMapping("/{queueItemId}/preferred-resource")
    public QueueItemResponse updatePreferredResource(
            @PathVariable UUID queueItemId,
            @RequestBody QueueItemPreferenceRequest request
    ) {
        return queueService.updatePreferredResource(queueItemId, request);
    }
}
