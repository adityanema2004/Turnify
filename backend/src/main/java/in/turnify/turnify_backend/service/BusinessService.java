package in.turnify.turnify_backend.service;

import in.turnify.turnify_backend.dto.BusinessRequest;
import in.turnify.turnify_backend.dto.BusinessResponse;
import in.turnify.turnify_backend.model.Business;
import in.turnify.turnify_backend.model.BusinessEngineType;
import in.turnify.turnify_backend.model.Role;
import in.turnify.turnify_backend.model.User;
import in.turnify.turnify_backend.repository.BusinessRepository;
import in.turnify.turnify_backend.repository.UserRepository;
import in.turnify.turnify_backend.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BusinessService {

    private final BusinessRepository businessRepository;
    private final UserRepository userRepository;
    private final SecurityUtils securityUtils;


    /* ==========================================================
       VALIDATE OWNERSHIP
       ========================================================== */

    @Transactional(readOnly = true)
    public Business validateAndGetOwnedBusiness(UUID businessId) {

        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new RuntimeException("Business not found"));

        UUID currentUserId = securityUtils.getCurrentUser().getId();

        if (!business.getOwnerId().equals(currentUserId)) {
            throw new AccessDeniedException("You do not own this business");
        }

        return business;
    }

    @Transactional(readOnly = true)
    public Business validateAndGetAccessibleBusiness(UUID businessId) {

        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new RuntimeException("Business not found"));

        User currentUser = securityUtils.getCurrentUser();

        boolean isOwner = business.getOwnerId().equals(currentUser.getId());
        boolean isAssignedStaff =
                currentUser.getRole() == Role.STAFF &&
                        businessId.equals(currentUser.getBusinessId());

        if (!isOwner && !isAssignedStaff) {
            throw new AccessDeniedException("You do not have access to this business");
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
                .engineType(parseEngineType(request.getEngineType(), request.getBusinessType()))
                .address(request.getAddress())
                .contactNumber(request.getContactNumber())
                .timezone(request.getTimezone())
                .cancellationPolicyJson(request.getCancellationPolicyJson())
                .ownerId(currentUser.getId())
                .build();

        businessRepository.save(business);
        currentUser.setBusinessId(business.getBusinessId());
        userRepository.save(currentUser);

        return mapToResponse(business);
    }

    /* ==========================================================
       GET MY BUSINESS
       ========================================================== */

    @Transactional(readOnly = true)
    public BusinessResponse getMyBusiness() {

        User currentUser = securityUtils.getCurrentUser();

        if (currentUser.getRole() == Role.STAFF) {
            if (currentUser.getBusinessId() == null) {
                return null;
            }

            return businessRepository.findById(currentUser.getBusinessId())
                    .map(this::mapToResponse)
                    .orElse(null);
        }

        return businessRepository
                .findByOwnerId(currentUser.getId())
                .stream()
                .findFirst()
                .map(this::mapToResponse)
                .orElse(null);
    }

    @Transactional(readOnly = true)
    public Business getOwnedBusinessForCurrentUser() {

        User currentUser = securityUtils.getCurrentUser();

        if (currentUser.getRole() != Role.BUSINESS_OWNER) {
            throw new AccessDeniedException("Only business owners can manage this area");
        }

        if (currentUser.getBusinessId() != null) {
            return validateAndGetOwnedBusiness(currentUser.getBusinessId());
        }

        return businessRepository.findByOwnerId(currentUser.getId())
                .stream()
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Business not found"));
    }

    /** Returns the business for the current staff user (or owner). */
    @Transactional(readOnly = true)
    public Business getStaffBusiness() {
        User currentUser = securityUtils.getCurrentUser();
        if (currentUser.getBusinessId() == null) {
            throw new RuntimeException("You are not assigned to a business");
        }
        return businessRepository.findById(currentUser.getBusinessId())
                .orElseThrow(() -> new RuntimeException("Business not found"));
    }

    /* ==========================================================
       PRIVATE MAPPER
       ========================================================== */

    private BusinessResponse mapToResponse(Business business) {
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

    private BusinessEngineType parseEngineType(String engineType, String businessType) {
        if (engineType == null || engineType.isBlank()) {
            return inferEngineTypeFromBusinessType(businessType);
        }

        try {
            return BusinessEngineType.valueOf(engineType.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new RuntimeException("Invalid business engine type");
        }
    }

    private BusinessEngineType inferEngineTypeFromBusinessType(String businessType) {
        if (businessType == null || businessType.isBlank()) {
            return BusinessEngineType.QUEUE;
        }

        String normalized = businessType.trim().toLowerCase();

        if (containsAny(normalized, "turf", "court", "hall", "parking", "co-working", "coworking", "studio", "ground", "arena")) {
            return BusinessEngineType.RESOURCE;
        }

        if (containsAny(normalized, "salon", "clinic", "doctor", "spa", "consult", "appointment", "therapy", "dental", "barber")) {
            return BusinessEngineType.APPOINTMENT;
        }

        return BusinessEngineType.QUEUE;
    }

    private boolean containsAny(String value, String... candidates) {
        for (String candidate : candidates) {
            if (value.contains(candidate)) {
                return true;
            }
        }
        return false;
    }
}
