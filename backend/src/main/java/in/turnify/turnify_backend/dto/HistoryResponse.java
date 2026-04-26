package in.turnify.turnify_backend.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Getter
@Builder
public class HistoryResponse {
    private LocalDate fromDate;
    private LocalDate toDate;
    private Integer customerCount;
    private BigDecimal totalEarnings;
    private List<HistoryEntryDto> entries;
}
