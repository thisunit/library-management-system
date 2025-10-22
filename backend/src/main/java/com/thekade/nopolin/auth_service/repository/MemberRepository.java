package com.thekade.nopolin.auth_service.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.thekade.nopolin.auth_service.entity.Member;
import com.thekade.nopolin.auth_service.entity.MembershipType;

@Repository
public interface MemberRepository extends JpaRepository<Member, Long> {
    
    Optional<Member> findByMemberId(String memberId);
    
    Optional<Member> findByEmail(String email);
    
    Optional<Member> findByUsername(String username);
    
    List<Member> findByMembershipType(MembershipType membershipType);
    
    List<Member> findByActiveTrue();
    
    boolean existsByMemberId(String memberId);
    
    boolean existsByEmail(String email);
}
