package in.turnify.turnify_backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Builder
public class BusinessResponse {

    private UUID businessId;
    private String businessName;
    private String businessType;
    private String engineType;
    private String address;
    private String contactNumber;
    private String timezone;
    private String cancellationPolicyJson;
    private LocalDateTime createdAt;
}
