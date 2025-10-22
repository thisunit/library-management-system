package com.thekade.nopolin.auth_service.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import com.thekade.nopolin.auth_service.entity.FineReason;
import com.thekade.nopolin.auth_service.entity.FineStatus;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FineResponseDTO {
    private Long id;
    private Long transactionId;
    private Long memberId;
    private String memberName;
    private BigDecimal amount;
    private FineReason reason;
    private FineStatus status;
    private LocalDate issuedDate;
    private LocalDate paidDate;
    private String description;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
