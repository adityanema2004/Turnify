package in.turnify.turnify_backend.repository;

import in.turnify.turnify_backend.model.Resource;
import in.turnify.turnify_backend.model.ResourceStatus;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
public interface ResourceRepository extends JpaRepository<Resource, UUID> {

    List<Resource> findByBusinessId(UUID businessId);

    List<Resource> findByBusinessIdAndStatus(UUID businessId, ResourceStatus status);

    @Modifying
    @Transactional
    @Query("UPDATE Resource r SET r.status = in.turnify.turnify_backend.model.ResourceStatus.AVAILABLE WHERE r.businessId = :businessId")
    void resetResourcesToAvailable(@Param("businessId") UUID businessId);

    @Modifying
    @Transactional
    @Query("UPDATE Resource r SET r.status = in.turnify.turnify_backend.model.ResourceStatus.AVAILABLE WHERE r.resourceId = :resourceId")
    void markResourceAvailable(@Param("resourceId") UUID resourceId);
}