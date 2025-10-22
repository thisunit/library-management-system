package com.thekade.nopolin.auth_service.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.thekade.nopolin.auth_service.entity.Fine;
import com.thekade.nopolin.auth_service.entity.FineStatus;

@Repository
public interface FineRepository extends JpaRepository<Fine, Long> {
    
    List<Fine> findByMemberId(Long memberId);
    
    List<Fine> findByStatus(FineStatus status);
    
    List<Fine> findByMemberIdAndStatus(Long memberId, FineStatus status);
    
    List<Fine> findByTransactionId(Long transactionId);
    
    @Query("SELECT SUM(f.amount) FROM Fine f WHERE f.member.id = ?1 AND f.status = 'PENDING'")
    java.math.BigDecimal calculateTotalPendingFinesByMemberId(Long memberId);
    
    boolean existsByTransactionId(Long transactionId);
}
