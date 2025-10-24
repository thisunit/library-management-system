package com.library.service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.library.dto.MemberDTO;
import com.library.dto.MemberResponseDTO;
import com.library.dto.MemberUpdateDTO;
import com.library.entity.Member;
import com.library.entity.Role;
import com.library.repository.MemberRepository;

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
    public MemberResponseDTO updateMember(Long id, MemberUpdateDTO memberUpdateDTO) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Member not found with id: " + id));

        member.setEmail(memberUpdateDTO.getEmail());
        member.setPhoneNumber(memberUpdateDTO.getPhoneNumber());
        member.setMembershipType(memberUpdateDTO.getMembershipType());
        member.setMembershipExpiryDate(memberUpdateDTO.getMembershipExpiryDate());
        member.setAddress(memberUpdateDTO.getAddress());
        member.setDateOfBirth(memberUpdateDTO.getDateOfBirth());
        member.setEmergencyContact(memberUpdateDTO.getEmergencyContact());
        
        if (memberUpdateDTO.getMaxBooksAllowed() != null) {
            member.setMaxBooksAllowed(memberUpdateDTO.getMaxBooksAllowed());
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
