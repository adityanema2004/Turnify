package in.turnify.turnify_backend.controller;

import in.turnify.turnify_backend.model.Customer;
import in.turnify.turnify_backend.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerRepository customerRepository;

//    Create New Customer
    @PostMapping
    public Customer createCustomer(@RequestBody Customer customer){
        return customerRepository.save(customer);
    }
//    Get Customer by ID
    @GetMapping("/{customerId}")
    public Customer getCustomerById(@PathVariable UUID customerId){
        return customerRepository.findById(customerId)
                .orElseThrow(()->new RuntimeException("Customer Not Found"));
    }

//    Get All Customer
    @GetMapping
    public List<Customer> getAllCustomers(){
        return customerRepository.findAll();
    }
}
