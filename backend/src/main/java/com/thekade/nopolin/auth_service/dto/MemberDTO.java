package com.thekade.nopolin.auth_service.dto;

import java.time.LocalDate;

import com.thekade.nopolin.auth_service.entity.MembershipType;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MemberDTO {
    
    @NotBlank(message = "Username is required")
    private String username;
    
    @NotBlank(message = "Password is required")
    private String password;
    
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;
    
    private String phoneNumber;
    
    @NotBlank(message = "Member ID is required")
    private String memberId;
    
    @NotNull(message = "Membership type is required")
    private MembershipType membershipType;
    
    private LocalDate membershipStartDate;
    
    private LocalDate membershipExpiryDate;
    
    private String address;
    
    private LocalDate dateOfBirth;
    
    private String emergencyContact;
    
    private Integer maxBooksAllowed;
}
