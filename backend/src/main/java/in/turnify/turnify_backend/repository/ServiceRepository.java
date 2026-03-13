package in.turnify.turnify_backend.repository;

import in.turnify.turnify_backend.model.Service;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ServiceRepository extends JpaRepository<Service, UUID>{
    List<Service> findByBusinessId(UUID businessId);

}
