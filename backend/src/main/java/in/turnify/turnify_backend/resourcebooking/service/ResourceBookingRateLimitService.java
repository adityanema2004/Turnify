package in.turnify.turnify_backend.resourcebooking.service;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class ResourceBookingRateLimitService {

    private static final int MAX_REQUESTS = 10;
    private static final long WINDOW_SECONDS = 60;

    private final Map<String, Deque<Instant>> requestLog = new ConcurrentHashMap<>();

    public synchronized void validateLockRequest(String key) {
        Instant now = Instant.now();
        Deque<Instant> instants = requestLog.computeIfAbsent(key, ignored -> new ArrayDeque<>());

        while (!instants.isEmpty() && instants.peekFirst().isBefore(now.minusSeconds(WINDOW_SECONDS))) {
            instants.pollFirst();
        }

        if (instants.size() >= MAX_REQUESTS) {
            throw new RuntimeException("Too many lock attempts. Please wait a minute and try again.");
        }

        instants.addLast(now);
    }
}
