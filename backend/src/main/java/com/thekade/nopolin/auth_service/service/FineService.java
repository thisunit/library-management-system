package com.thekade.nopolin.auth_service.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.thekade.nopolin.auth_service.dto.FineDTO;
import com.thekade.nopolin.auth_service.dto.FineResponseDTO;
import com.thekade.nopolin.auth_service.entity.BorrowTransaction;
import com.thekade.nopolin.auth_service.entity.Fine;
import com.thekade.nopolin.auth_service.entity.FineStatus;
import com.thekade.nopolin.auth_service.entity.Member;
import com.thekade.nopolin.auth_service.repository.BorrowTransactionRepository;
import com.thekade.nopolin.auth_service.repository.FineRepository;
import com.thekade.nopolin.auth_service.repository.MemberRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class FineService {

    private final FineRepository fineRepository;
    private final BorrowTransactionRepository transactionRepository;
    private final MemberRepository memberRepository;
    private static final BigDecimal DAILY_FINE_RATE = new BigDecimal("1.00"); // $1 per day

    @Transactional
    public FineResponseDTO createFine(FineDTO fineDTO) {
        BorrowTransaction transaction = transactionRepository.findById(fineDTO.getTransactionId())
                .orElseThrow(() -> new RuntimeException("Transaction not found with id: " + fineDTO.getTransactionId()));

        Member member = memberRepository.findById(fineDTO.getMemberId())
                .orElseThrow(() -> new RuntimeException("Member not found with id: " + fineDTO.getMemberId()));

        if (fineRepository.existsByTransactionId(fineDTO.getTransactionId())) {
            throw new RuntimeException("Fine already exists for this transaction");
        }

        Fine fine = Fine.builder()
                .transaction(transaction)
                .member(member)
                .amount(fineDTO.getAmount())
                .reason(fineDTO.getReason())
                .status(FineStatus.PENDING)
                .issuedDate(LocalDate.now())
                .description(fineDTO.getDescription())
                .build();

        fine = fineRepository.save(fine);
        return mapToResponseDTO(fine);
    }

    @Transactional
    public FineResponseDTO createOverdueFine(Long transactionId) {
        BorrowTransaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new RuntimeException("Transaction not found with id: " + transactionId));

        if (!transaction.isOverdue()) {
            throw new RuntimeException("Transaction is not overdue");
        }

        if (fineRepository.existsByTransactionId(transactionId)) {
            throw new RuntimeException("Fine already exists for this transaction");
        }

        long daysOverdue = transaction.getDaysOverdue();
        BigDecimal fineAmount = DAILY_FINE_RATE.multiply(BigDecimal.valueOf(daysOverdue));

        Fine fine = Fine.builder()
                .transaction(transaction)
                .member(transaction.getMember())
                .amount(fineAmount)
                .reason(com.thekade.nopolin.auth_service.entity.FineReason.OVERDUE)
                .status(FineStatus.PENDING)
                .issuedDate(LocalDate.now())
                .description("Overdue fine for " + daysOverdue + " days")
                .build();

        fine = fineRepository.save(fine);
        return mapToResponseDTO(fine);
    }

    public List<FineResponseDTO> getAllFines() {
        return fineRepository.findAll().stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    public FineResponseDTO getFineById(Long id) {
        Fine fine = fineRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Fine not found with id: " + id));
        return mapToResponseDTO(fine);
    }

    public List<FineResponseDTO> getFinesByMemberId(Long memberId) {
        return fineRepository.findByMemberId(memberId).stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    public List<FineResponseDTO> getPendingFines() {
        return fineRepository.findByStatus(FineStatus.PENDING).stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    public BigDecimal getTotalPendingFinesByMember(Long memberId) {
        BigDecimal total = fineRepository.calculateTotalPendingFinesByMemberId(memberId);
        return total != null ? total : BigDecimal.ZERO;
    }

    @Transactional
    public FineResponseDTO markFineAsPaid(Long id) {
        Fine fine = fineRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Fine not found with id: " + id));

        if (!fine.isPending()) {
            throw new RuntimeException("Only pending fines can be marked as paid");
        }

        fine.markAsPaid();
        fine = fineRepository.save(fine);
        return mapToResponseDTO(fine);
    }

    @Transactional
    public FineResponseDTO waiveFine(Long id, String reason) {
        Fine fine = fineRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Fine not found with id: " + id));

        if (!fine.isPending()) {
            throw new RuntimeException("Only pending fines can be waived");
        }

        fine.markAsWaived(reason);
        fine = fineRepository.save(fine);
        return mapToResponseDTO(fine);
    }

    @Transactional
    public void deleteFine(Long id) {
        Fine fine = fineRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Fine not found with id: " + id));
        fineRepository.delete(fine);
    }

    @Transactional
    public void generateOverdueFines() {
        List<BorrowTransaction> overdueTransactions = transactionRepository.findOverdueTransactions(LocalDate.now());
        
        for (BorrowTransaction transaction : overdueTransactions) {
            if (!fineRepository.existsByTransactionId(transaction.getId())) {
                createOverdueFine(transaction.getId());
            }
        }
    }

    private FineResponseDTO mapToResponseDTO(Fine fine) {
        return FineResponseDTO.builder()
                .id(fine.getId())
                .transactionId(fine.getTransaction().getId())
                .memberId(fine.getMember().getId())
                .memberName(fine.getMember().getUsername())
                .amount(fine.getAmount())
                .reason(fine.getReason())
                .status(fine.getStatus())
                .issuedDate(fine.getIssuedDate())
                .paidDate(fine.getPaidDate())
                .description(fine.getDescription())
                .createdAt(fine.getCreatedAt())
                .updatedAt(fine.getUpdatedAt())
                .build();
    }
}
