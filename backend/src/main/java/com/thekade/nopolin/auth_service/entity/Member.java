package com.thekade.nopolin.auth_service.entity;

import java.time.LocalDate;
import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;

@Data
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "members")
@PrimaryKeyJoinColumn(name = "user_id")
public class Member extends User {

    @Column(name = "member_id", unique = true, nullable = false, length = 20)
    private String memberId;

    @Column(name = "membership_type", nullable = false)
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private MembershipType membershipType = MembershipType.BASIC;

    @Column(name = "membership_start_date")
    private LocalDate membershipStartDate;

    @Column(name = "membership_expiry_date")
    private LocalDate membershipExpiryDate;

    @Column(name = "address", columnDefinition = "TEXT")
    private String address;

    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    @Column(name = "emergency_contact", length = 20)
    private String emergencyContact;

    @Builder.Default
    @Column(name = "max_books_allowed", nullable = false)
    private Integer maxBooksAllowed = 3;

    @Builder.Default
    @Column(name = "current_books_borrowed", nullable = false)
    private Integer currentBooksBorrowed = 0;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // Helper methods
    public boolean canBorrowBooks() {
        return active && 
               currentBooksBorrowed < maxBooksAllowed && 
               (membershipExpiryDate == null || membershipExpiryDate.isAfter(LocalDate.now()));
    }

    public boolean isMembershipExpired() {
        return membershipExpiryDate != null && membershipExpiryDate.isBefore(LocalDate.now());
    }

    public void incrementBorrowedBooks() {
        this.currentBooksBorrowed++;
    }

    public void decrementBorrowedBooks() {
        if (this.currentBooksBorrowed > 0) {
            this.currentBooksBorrowed--;
        }
    }
}
