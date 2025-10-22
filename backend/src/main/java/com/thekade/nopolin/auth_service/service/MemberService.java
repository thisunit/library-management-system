package com.thekade.nopolin.auth_service.service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.thekade.nopolin.auth_service.dto.MemberDTO;
import com.thekade.nopolin.auth_service.dto.MemberResponseDTO;
import com.thekade.nopolin.auth_service.entity.Member;
import com.thekade.nopolin.auth_service.entity.Role;
import com.thekade.nopolin.auth_service.repository.MemberRepository;

import lombok.RequiredArgsConstructor;

/**
 * Service for managing library members.
 * Note: Members are created by administrators through the system.
 * Members cannot self-register - they are created by admins with their credentials.
 */
@Service
@RequiredArgsConstructor
public class MemberService {

    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public MemberResponseDTO createMember(MemberDTO memberDTO) {
        if (memberRepository.existsByMemberId(memberDTO.getMemberId())) {
            throw new RuntimeException("Member ID already exists: " + memberDTO.getMemberId());
        }
        if (memberRepository.existsByEmail(memberDTO.getEmail())) {
            throw new RuntimeException("Email already exists: " + memberDTO.getEmail());
        }

        Member member = Member.builder()
                .username(memberDTO.getUsername())
                .password(passwordEncoder.encode(memberDTO.getPassword()))
                .email(memberDTO.getEmail())
                .phoneNumber(memberDTO.getPhoneNumber())
                .role(Role.USER)
                .active(true)
                .memberId(memberDTO.getMemberId())
                .membershipType(memberDTO.getMembershipType())
                .membershipStartDate(memberDTO.getMembershipStartDate() != null ? 
                        memberDTO.getMembershipStartDate() : LocalDate.now())
                .membershipExpiryDate(memberDTO.getMembershipExpiryDate())
                .address(memberDTO.getAddress())
                .dateOfBirth(memberDTO.getDateOfBirth())
                .emergencyContact(memberDTO.getEmergencyContact())
                .maxBooksAllowed(memberDTO.getMaxBooksAllowed() != null ? 
                        memberDTO.getMaxBooksAllowed() : 3)
                .currentBooksBorrowed(0)
                .build();

        member = memberRepository.save(member);
        return mapToResponseDTO(member);
    }

    public List<MemberResponseDTO> getAllMembers() {
        return memberRepository.findAll().stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    public MemberResponseDTO getMemberById(Long id) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Member not found with id: " + id));
        return mapToResponseDTO(member);
    }

    public MemberResponseDTO getMemberByMemberId(String memberId) {
        Member member = memberRepository.findByMemberId(memberId)
                .orElseThrow(() -> new RuntimeException("Member not found with member ID: " + memberId));
        return mapToResponseDTO(member);
    }

    public List<MemberResponseDTO> getActiveMembers() {
        return memberRepository.findByActiveTrue().stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public MemberResponseDTO updateMember(Long id, MemberDTO memberDTO) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Member not found with id: " + id));

        member.setEmail(memberDTO.getEmail());
        member.setPhoneNumber(memberDTO.getPhoneNumber());
        member.setMembershipType(memberDTO.getMembershipType());
        member.setMembershipExpiryDate(memberDTO.getMembershipExpiryDate());
        member.setAddress(memberDTO.getAddress());
        member.setDateOfBirth(memberDTO.getDateOfBirth());
        member.setEmergencyContact(memberDTO.getEmergencyContact());
        
        if (memberDTO.getMaxBooksAllowed() != null) {
            member.setMaxBooksAllowed(memberDTO.getMaxBooksAllowed());
        }

        member = memberRepository.save(member);
        return mapToResponseDTO(member);
    }

    @Transactional
    public void deactivateMember(Long id) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Member not found with id: " + id));
        member.setActive(false);
        memberRepository.save(member);
    }

    @Transactional
    public void deleteMember(Long id) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Member not found with id: " + id));
        memberRepository.delete(member);
    }

    private MemberResponseDTO mapToResponseDTO(Member member) {
        return MemberResponseDTO.builder()
                .id(member.getId())
                .username(member.getUsername())
                .email(member.getEmail())
                .phoneNumber(member.getPhoneNumber())
                .memberId(member.getMemberId())
                .membershipType(member.getMembershipType())
                .membershipStartDate(member.getMembershipStartDate())
                .membershipExpiryDate(member.getMembershipExpiryDate())
                .address(member.getAddress())
                .dateOfBirth(member.getDateOfBirth())
                .emergencyContact(member.getEmergencyContact())
                .maxBooksAllowed(member.getMaxBooksAllowed())
                .currentBooksBorrowed(member.getCurrentBooksBorrowed())
                .active(member.isActive())
                .createdAt(member.getCreatedAt())
                .updatedAt(member.getUpdatedAt())
                .build();
    }
}
