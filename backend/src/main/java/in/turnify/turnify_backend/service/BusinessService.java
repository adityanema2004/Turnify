package in.turnify.turnify_backend.service;

import in.turnify.turnify_backend.dto.BusinessRequest;
import in.turnify.turnify_backend.dto.BusinessResponse;
import in.turnify.turnify_backend.model.Business;
import in.turnify.turnify_backend.model.User;
import in.turnify.turnify_backend.repository.BusinessRepository;
import in.turnify.turnify_backend.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BusinessService {

    private final BusinessRepository businessRepository;
    private final SecurityUtils securityUtils;


    /* ==========================================================
       VALIDATE OWNERSHIP
       ========================================================== */

    @Transactional(readOnly = true)
    public Business validateAndGetBusiness(UUID businessId) {

        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new RuntimeException("Business not found"));

        UUID currentUserId = securityUtils.getCurrentUser().getId();

        if (!business.getOwnerId().equals(currentUserId)) {
            throw new AccessDeniedException("You do not own this business");
        }

        return business;
    }

    /* ==========================================================
       CREATE BUSINESS
       ========================================================== */

    @Transactional
    public BusinessResponse createBusiness(BusinessRequest request) {

        User currentUser = securityUtils.getCurrentUser();

        if (request.getBusinessName() == null || request.getBusinessName().isBlank()) {
            throw new RuntimeException("Business name is required");
        }

        if (request.getBusinessType() == null || request.getBusinessType().isBlank()) {
            throw new RuntimeException("Business type is required");
        }

        // Rule: One business per owner (can remove later for multi-business support)
        boolean alreadyExists =
                businessRepository.existsByOwnerId(currentUser.getId());

        if (alreadyExists) {
            throw new RuntimeException("You already own a business");
        }

        Business business = Business.builder()
                .businessName(request.getBusinessName().trim())
                .businessType(request.getBusinessType().trim())
                .address(request.getAddress())
                .contactNumber(request.getContactNumber())
                .ownerId(currentUser.getId()) // 🔒 Ownership auto assigned
                .build();

        businessRepository.save(business);

        return mapToResponse(business);
    }

    /* ==========================================================
       GET MY BUSINESS
       ========================================================== */

    @Transactional(readOnly = true)
    public BusinessResponse getMyBusiness() {

        User currentUser = securityUtils.getCurrentUser();

        return businessRepository
                .findByOwnerId(currentUser.getId())
                .stream()
                .findFirst()
                .map(this::mapToResponse)
                .orElse(null);
    }

    /* ==========================================================
       PRIVATE MAPPER
       ========================================================== */

    private BusinessResponse mapToResponse(Business business) {
        return BusinessResponse.builder()
                .businessId(business.getBusinessId())
                .businessName(business.getBusinessName())
                .businessType(business.getBusinessType())
                .address(business.getAddress())
                .contactNumber(business.getContactNumber())
                .createdAt(business.getCreatedAt())
                .build();
    }
}
