package in.turnify.turnify_backend.controller;

import in.turnify.turnify_backend.dto.ServiceRequest;
import in.turnify.turnify_backend.model.Service;
import in.turnify.turnify_backend.repository.ServiceRepository;
import in.turnify.turnify_backend.service.BusinessService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;


@RestController
@RequestMapping("/api/services")
@RequiredArgsConstructor
public class ServiceController {

    private final ServiceRepository serviceRepository;
    private final BusinessService businessService;

    @PostMapping
    public Service createService(@RequestBody ServiceRequest request) {

        businessService.validateAndGetBusiness(request.getBusinessId());

        Service service = Service.builder()
                .businessId(request.getBusinessId())
                .serviceName(request.getServiceName())
                .averageDuration(request.getAverageDuration())
                .active(true) // 🔥 explicitly set
                .build();

        return serviceRepository.save(service);
    }


    @GetMapping("/business/{businessId}")
    public List<Service> getServicesByBusiness(@PathVariable UUID businessId) {
        // No ownership check — this is a public endpoint so customers
        // can see available services when joining via QR code
        return serviceRepository.findByBusinessId(businessId);
    }

    @PutMapping("/{serviceId}")
    public Service updateService(
            @PathVariable UUID serviceId,
            @RequestBody ServiceRequest request
    ) {

        Service service = serviceRepository.findById(serviceId)
                .orElseThrow(() -> new RuntimeException("Service not found"));

        businessService.validateAndGetBusiness(service.getBusinessId());

        service.setServiceName(request.getServiceName());
        service.setAverageDuration(request.getAverageDuration());

        return serviceRepository.save(service);
    }


    @DeleteMapping("/{serviceId}")
    public void deleteService(@PathVariable UUID serviceId){

        Service service = serviceRepository.findById(serviceId)
                .orElseThrow(() -> new RuntimeException("Service not found"));

        businessService.validateAndGetBusiness(service.getBusinessId());

        serviceRepository.delete(service);
    }

    /* ==========================================================
       TOGGLE SERVICE ACTIVE STATUS
       ========================================================== */

    @PutMapping("/{serviceId}/toggle")
    public Service toggleService(@PathVariable UUID serviceId) {

        Service service = serviceRepository.findById(serviceId)
                .orElseThrow(() -> new RuntimeException("Service not found"));

        businessService.validateAndGetBusiness(service.getBusinessId());

        service.setActive(!service.getActive());

        return serviceRepository.save(service);
    }
}
