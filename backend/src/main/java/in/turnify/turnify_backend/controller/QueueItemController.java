package in.turnify.turnify_backend.controller;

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

    // 🔹 CUSTOMER + STAFF (READ ONLY)
    @GetMapping("/{queueItemId}")
    public QueueItemResponse getQueueItem(
            @PathVariable UUID queueItemId
    ) {
        return queueService.getQueueItem(queueItemId);
    }

    // 🔹 STAFF ONLY (ACTION)
    @PutMapping("/{queueItemId}/complete")
    public void completeQueueItem(
            @PathVariable UUID queueItemId,
            @RequestParam QueueItemStatus status
    ) {
        queueService.completeQueueItem(queueItemId, status);
    }
}
