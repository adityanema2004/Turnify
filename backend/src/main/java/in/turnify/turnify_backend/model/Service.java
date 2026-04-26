package in.turnify.turnify_backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "services")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Service {

    @Id
    @GeneratedValue
    private UUID serviceId;

    @Column(nullable = false)
    private String serviceName;

    @Column(nullable = false)
    private UUID businessId;


    @Column(nullable = false)
    private Integer averageDuration;

    @Column(precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal price = BigDecimal.ZERO;

    @Column(nullable = false)
    private Boolean active = true;

    private LocalDateTime createdAt;

    @PrePersist
    public void onCreate(){
        this.createdAt=LocalDateTime.now();
        if (this.price == null) {
            this.price = BigDecimal.ZERO;
        }
    }
}
