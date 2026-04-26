package in.turnify.turnify_backend.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class QueueItemPreferenceRequest {
    private UUID preferredResourceId;
}
