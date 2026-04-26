package in.turnify.turnify_backend.resourcebooking.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@Slf4j
public class ResourceBookingEventService {

    public void emitAnalytics(String event, Map<String, Object> payload) {
        log.info("resource-booking analytics event={} payload={}", event, payload);
    }

    public void notify(String notificationType, Map<String, Object> payload) {
        log.info("resource-booking notification type={} payload={}", notificationType, payload);
    }
}
