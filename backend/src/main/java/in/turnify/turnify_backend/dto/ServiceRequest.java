package in.turnify.turnify_backend.dto;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.UUID;

@Getter
@Setter
public class ServiceRequest {

    private UUID businessId;
    private String serviceName;
    private Integer averageDuration;
    private BigDecimal price;
}
