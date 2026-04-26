package in.turnify.turnify_backend.controller;

import in.turnify.turnify_backend.model.Resource;
import in.turnify.turnify_backend.model.ResourceStatus;
import in.turnify.turnify_backend.repository.ResourceRepository;
import in.turnify.turnify_backend.service.BusinessService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/resources")
@RequiredArgsConstructor
public class ResourceController {

    private final ResourceRepository resourceRepository;
    private final BusinessService businessService;

    /* ==========================================================
       CREATE RESOURCE
       ========================================================== */

    @PostMapping
    public Resource createResource(@RequestBody Resource resource) {

        // 🔒 Ensure current user owns this business
        businessService.validateAndGetOwnedBusiness(resource.getBusinessId());

        return resourceRepository.save(resource);
    }

    /* ==========================================================
       GET RESOURCES BY BUSINESS
       ========================================================== */

    @GetMapping("/business/{businessId}")
    public List<Resource> getResourcesByBusiness(
            @PathVariable UUID businessId
    ) {

        // 🔒 Ownership check
        businessService.validateAndGetAccessibleBusiness(businessId);

        return resourceRepository.findByBusinessId(businessId);
    }

    /* ==========================================================
       TOGGLE RESOURCE ACTIVE STATUS
       ========================================================== */

    @PutMapping("/{resourceId}/toggle")
    public Resource toggleResource(@PathVariable UUID resourceId) {

        Resource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new RuntimeException("Resource not found"));

        businessService.validateAndGetOwnedBusiness(resource.getBusinessId());

        if (resource.getStatus() == ResourceStatus.BUSY) {
            throw new RuntimeException("Cannot disable a busy resource");
        }

        resource.setStatus(
                resource.getStatus() == ResourceStatus.INACTIVE
                        ? ResourceStatus.AVAILABLE
                        : ResourceStatus.INACTIVE
        );

        return resourceRepository.save(resource);
    }


    /* ==========================================================
       DELETE RESOURCE
       ========================================================== */

    @DeleteMapping("/{resourceId}")
    public void deleteResource(@PathVariable UUID resourceId) {

        Resource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new RuntimeException("Resource not found"));

        // 🔒 Ensure owner
        businessService.validateAndGetOwnedBusiness(resource.getBusinessId());

        resourceRepository.delete(resource);
    }
    @GetMapping("/business/{businessId}/available")
    public List<Resource> getAvailableResources(
            @PathVariable UUID businessId
    ) {
        businessService.validateAndGetAccessibleBusiness(businessId);

        return resourceRepository.findByBusinessIdAndStatus(businessId, ResourceStatus.AVAILABLE);
    }
    @PatchMapping("/{resourceId}/available")
    @Transactional
    public ResponseEntity<Void> makeAvailable(@PathVariable UUID resourceId) {

        Resource resource = resourceRepository.findById(resourceId)
                .orElseThrow(() -> new RuntimeException("Resource not found"));

        businessService.validateAndGetAccessibleBusiness(resource.getBusinessId());

        resourceRepository.markResourceAvailable(resourceId);

        return ResponseEntity.ok().build();
    }
}
