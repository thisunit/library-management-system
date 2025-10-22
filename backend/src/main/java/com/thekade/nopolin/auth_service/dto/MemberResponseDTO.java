package com.thekade.nopolin.auth_service.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.thekade.nopolin.auth_service.entity.MembershipType;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MemberResponseDTO {
    private Long id;
    private String username;
    private String email;
    private String phoneNumber;
    private String memberId;
    private MembershipType membershipType;
    private LocalDate membershipStartDate;
    private LocalDate membershipExpiryDate;
    private String address;
    private LocalDate dateOfBirth;
    private String emergencyContact;
    private Integer maxBooksAllowed;
    private Integer currentBooksBorrowed;
    private boolean active;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
