package com.thekade.nopolin.auth_service.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.thekade.nopolin.auth_service.entity.TransactionStatus;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransactionResponseDTO {
    private Long id;
    private Long memberId;
    private String memberName;
    private Long bookId;
    private String bookTitle;
    private LocalDate borrowDate;
    private LocalDate dueDate;
    private LocalDate returnDate;
    private TransactionStatus status;
    private String notes;
    private Long daysOverdue;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
