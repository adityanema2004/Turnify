package in.turnify.turnify_backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "businesses")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Business {

    @Id
    @GeneratedValue
    private UUID businessId;

    @Column(nullable = false)
    private String businessName;

    @Column(nullable = false)
    private String businessType;

    private String address;
    private String contactNumber;

    @Column(nullable = false)
    private UUID ownerId;   // 🔥 IMPORTANT

    private LocalDateTime createdAt;

    @PrePersist
    public void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
