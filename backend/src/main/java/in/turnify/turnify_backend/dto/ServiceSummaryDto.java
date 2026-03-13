package in.turnify.turnify_backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
public class ServiceSummaryDto {
    private UUID serviceId;
    private String serviceName;
    private Integer duration;
}
