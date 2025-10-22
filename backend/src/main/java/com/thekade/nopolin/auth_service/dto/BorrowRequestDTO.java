package com.thekade.nopolin.auth_service.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BorrowRequestDTO {
    
    @NotNull(message = "Member ID is required")
    private Long memberId;
    
    @NotNull(message = "Book ID is required")
    private Long bookId;
    
    private Integer borrowDays; // Optional, defaults to 14 days
    
    private String notes;
}
