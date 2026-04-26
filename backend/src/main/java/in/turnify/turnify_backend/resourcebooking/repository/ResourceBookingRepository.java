package in.turnify.turnify_backend.resourcebooking.repository;

import in.turnify.turnify_backend.resourcebooking.model.ResourceBooking;
import in.turnify.turnify_backend.resourcebooking.model.ResourceBookingStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ResourceBookingRepository extends JpaRepository<ResourceBooking, UUID> {

    @Query("""
            select b from ResourceBooking b
            where b.resourceId = :resourceId
              and b.bookingDate = :bookingDate
              and b.status in :statuses
              and (b.status <> in.turnify.turnify_backend.resourcebooking.model.ResourceBookingStatus.LOCKED or b.lockExpiresAt > :lockCutoff)
            order by b.startTime asc
            """)
    List<ResourceBooking> findActiveBookings(
            @Param("resourceId") UUID resourceId,
            @Param("bookingDate") LocalDate bookingDate,
            @Param("statuses") Collection<ResourceBookingStatus> statuses,
            @Param("lockCutoff") LocalDateTime lockCutoff
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            select b from ResourceBooking b
            where b.resourceId = :resourceId
              and b.bookingDate = :bookingDate
              and b.status in :statuses
              and (b.status <> in.turnify.turnify_backend.resourcebooking.model.ResourceBookingStatus.LOCKED or b.lockExpiresAt > :lockCutoff)
              and :requestedStart < b.endTime
              and :requestedEnd > b.startTime
            """)
    List<ResourceBooking> findOverlappingBookingsForUpdate(
            @Param("resourceId") UUID resourceId,
            @Param("bookingDate") LocalDate bookingDate,
            @Param("requestedStart") LocalTime requestedStart,
            @Param("requestedEnd") LocalTime requestedEnd,
            @Param("statuses") Collection<ResourceBookingStatus> statuses,
            @Param("lockCutoff") LocalDateTime lockCutoff
    );

    List<ResourceBooking> findByCustomerIdOrderByBookingDateDescStartTimeDesc(UUID customerId);

    List<ResourceBooking> findByCustomerIdAndStatusOrderByBookingDateDescStartTimeDesc(UUID customerId, ResourceBookingStatus status);

    List<ResourceBooking> findByResourceIdAndBookingDateOrderByStartTimeAsc(UUID resourceId, LocalDate bookingDate);

    List<ResourceBooking> findByStatusAndLockExpiresAtBefore(ResourceBookingStatus status, LocalDateTime cutoff);

    Optional<ResourceBooking> findByBookingToken(String bookingToken);

    @Query("""
            select b from ResourceBooking b
            where b.resourceId in :resourceIds
              and b.bookingDate between :fromDate and :toDate
              and b.status in (
                in.turnify.turnify_backend.resourcebooking.model.ResourceBookingStatus.CONFIRMED,
                in.turnify.turnify_backend.resourcebooking.model.ResourceBookingStatus.COMPLETED
              )
            order by b.bookingDate desc, b.startTime desc
            """)
    List<ResourceBooking> findCompletedBookingsByResourceIdsAndDateRange(
            @Param("resourceIds") List<UUID> resourceIds,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate
    );
}
