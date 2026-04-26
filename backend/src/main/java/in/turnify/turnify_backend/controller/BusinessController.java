package in.turnify.turnify_backend.controller;

import in.turnify.turnify_backend.dto.BusinessRequest;
import in.turnify.turnify_backend.dto.BusinessResponse;
import in.turnify.turnify_backend.model.Business;
import in.turnify.turnify_backend.model.BusinessEngineType;
import in.turnify.turnify_backend.repository.BusinessRepository;
import in.turnify.turnify_backend.service.BusinessService;
import lombok.AllArgsConstructor;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/businesses")
@AllArgsConstructor
public class BusinessController {

    private final BusinessRepository businessRepository;
    private final BusinessService businessService;

    //    Create New Business
    @PostMapping
    public BusinessResponse createBusiness(
            @RequestBody BusinessRequest request
    ) {
        return businessService.createBusiness(request);
    }
//    Get Business by ID
    @GetMapping("/{businessId}")
    public Business getBusinessById(@PathVariable UUID businessId){
        businessService.validateAndGetAccessibleBusiness(businessId);
        return businessRepository.findById(businessId)
                .orElseThrow(()->new RuntimeException("Business Not Found"));
    }

//    Get All Business
    @GetMapping
    public List<Business> getAllBusinesses(){
        return businessRepository.findAll();
    }

    @GetMapping("/me")
    public BusinessResponse getMyBusiness() {
        return businessService.getMyBusiness();
    }

    @GetMapping("/public/{businessId}")
    public BusinessResponse getBusinessPublic(@PathVariable UUID businessId) {

        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new RuntimeException("Business not found"));

        return BusinessResponse.builder()
                .businessId(business.getBusinessId())
                .businessName(business.getBusinessName())
                .businessType(business.getBusinessType())
                .engineType(business.getEngineType() != null ? business.getEngineType().name() : BusinessEngineType.QUEUE.name())
                .address(business.getAddress())
                .contactNumber(business.getContactNumber())
                .timezone(business.getTimezone())
                .cancellationPolicyJson(business.getCancellationPolicyJson())
                .createdAt(business.getCreatedAt())
                .build();
    }


}
