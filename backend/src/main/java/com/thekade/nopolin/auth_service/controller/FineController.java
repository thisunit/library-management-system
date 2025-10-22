package com.thekade.nopolin.auth_service.controller;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.thekade.nopolin.auth_service.dto.FineDTO;
import com.thekade.nopolin.auth_service.dto.FineResponseDTO;
import com.thekade.nopolin.auth_service.service.FineService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/fines")
@RequiredArgsConstructor
public class FineController {

    private final FineService fineService;

    @PostMapping
    public ResponseEntity<FineResponseDTO> createFine(@Valid @RequestBody FineDTO fineDTO) {
        FineResponseDTO response = fineService.createFine(fineDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/overdue/{transactionId}")
    public ResponseEntity<FineResponseDTO> createOverdueFine(@PathVariable Long transactionId) {
        FineResponseDTO response = fineService.createOverdueFine(transactionId);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<FineResponseDTO>> getAllFines() {
        List<FineResponseDTO> fines = fineService.getAllFines();
        return ResponseEntity.ok(fines);
    }

    @GetMapping("/{id}")
    public ResponseEntity<FineResponseDTO> getFineById(@PathVariable Long id) {
        FineResponseDTO fine = fineService.getFineById(id);
        return ResponseEntity.ok(fine);
    }

    @GetMapping("/member/{memberId}")
    public ResponseEntity<List<FineResponseDTO>> getFinesByMember(@PathVariable Long memberId) {
        List<FineResponseDTO> fines = fineService.getFinesByMemberId(memberId);
        return ResponseEntity.ok(fines);
    }

    @GetMapping("/member/{memberId}/total")
    public ResponseEntity<BigDecimal> getTotalPendingFinesByMember(@PathVariable Long memberId) {
        BigDecimal total = fineService.getTotalPendingFinesByMember(memberId);
        return ResponseEntity.ok(total);
    }

    @GetMapping("/pending")
    public ResponseEntity<List<FineResponseDTO>> getPendingFines() {
        List<FineResponseDTO> fines = fineService.getPendingFines();
        return ResponseEntity.ok(fines);
    }

    @PutMapping("/{id}/pay")
    public ResponseEntity<FineResponseDTO> markFineAsPaid(@PathVariable Long id) {
        FineResponseDTO response = fineService.markFineAsPaid(id);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/waive")
    public ResponseEntity<FineResponseDTO> waiveFine(
            @PathVariable Long id,
            @RequestParam String reason) {
        FineResponseDTO response = fineService.waiveFine(id, reason);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFine(@PathVariable Long id) {
        fineService.deleteFine(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/generate-overdue")
    public ResponseEntity<Void> generateOverdueFines() {
        fineService.generateOverdueFines();
        return ResponseEntity.ok().build();
    }
}
