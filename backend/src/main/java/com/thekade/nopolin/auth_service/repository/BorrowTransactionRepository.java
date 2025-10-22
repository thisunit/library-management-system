package com.thekade.nopolin.auth_service.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.thekade.nopolin.auth_service.entity.BorrowTransaction;
import com.thekade.nopolin.auth_service.entity.TransactionStatus;

@Repository
public interface BorrowTransactionRepository extends JpaRepository<BorrowTransaction, Long> {
    
    List<BorrowTransaction> findByMemberId(Long memberId);
    
    List<BorrowTransaction> findByBookId(Long bookId);
    
    List<BorrowTransaction> findByStatus(TransactionStatus status);
    
    List<BorrowTransaction> findByMemberIdAndStatus(Long memberId, TransactionStatus status);
    
    @Query("SELECT bt FROM BorrowTransaction bt WHERE bt.status = 'BORROWED' AND bt.dueDate < ?1")
    List<BorrowTransaction> findOverdueTransactions(LocalDate currentDate);
    
    @Query("SELECT COUNT(bt) FROM BorrowTransaction bt WHERE bt.member.id = ?1 AND bt.status = 'BORROWED'")
    Long countActiveBorrowsByMemberId(Long memberId);
    
    boolean existsByMemberIdAndBookIdAndStatus(Long memberId, Long bookId, TransactionStatus status);
}
