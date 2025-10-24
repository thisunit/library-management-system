package com.library.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import com.library.entity.FineReason;
import com.library.entity.FineStatus;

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
