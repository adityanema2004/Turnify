package in.turnify.turnify_backend.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class BusinessRequest {

    private String businessName;
    private String businessType;
    private String engineType;
    private String address;
    private String contactNumber;
    private String timezone;
    private String cancellationPolicyJson;
}
