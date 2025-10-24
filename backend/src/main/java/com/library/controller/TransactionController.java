package com.library.controller;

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

import com.library.dto.BorrowRequestDTO;
import com.library.dto.TransactionResponseDTO;
import com.library.service.BorrowTransactionService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final BorrowTransactionService transactionService;

    @PostMapping("/borrow")
    public ResponseEntity<TransactionResponseDTO> borrowBook(@Valid @RequestBody BorrowRequestDTO request) {
        TransactionResponseDTO response = transactionService.borrowBook(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}/return")
    public ResponseEntity<TransactionResponseDTO> returnBook(@PathVariable Long id) {
        TransactionResponseDTO response = transactionService.returnBook(id);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/extend")
    public ResponseEntity<TransactionResponseDTO> extendDueDate(
            @PathVariable Long id,
            @RequestParam(defaultValue = "7") Integer days) {
        TransactionResponseDTO response = transactionService.extendDueDate(id, days);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<TransactionResponseDTO>> getAllTransactions() {
        List<TransactionResponseDTO> transactions = transactionService.getAllTransactions();
        return ResponseEntity.ok(transactions);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TransactionResponseDTO> getTransactionById(@PathVariable Long id) {
        TransactionResponseDTO transaction = transactionService.getTransactionById(id);
        return ResponseEntity.ok(transaction);
    }

    @GetMapping("/member/{memberId}")
    public ResponseEntity<List<TransactionResponseDTO>> getTransactionsByMember(@PathVariable Long memberId) {
        List<TransactionResponseDTO> transactions = transactionService.getTransactionsByMemberId(memberId);
        return ResponseEntity.ok(transactions);
    }

    @GetMapping("/book/{bookId}")
    public ResponseEntity<List<TransactionResponseDTO>> getTransactionsByBook(@PathVariable Long bookId) {
        List<TransactionResponseDTO> transactions = transactionService.getTransactionsByBookId(bookId);
        return ResponseEntity.ok(transactions);
    }

    @GetMapping("/active")
    public ResponseEntity<List<TransactionResponseDTO>> getActiveTransactions() {
        List<TransactionResponseDTO> transactions = transactionService.getActiveTransactions();
        return ResponseEntity.ok(transactions);
    }

    @GetMapping("/overdue")
    public ResponseEntity<List<TransactionResponseDTO>> getOverdueTransactions() {
        List<TransactionResponseDTO> transactions = transactionService.getOverdueTransactions();
        return ResponseEntity.ok(transactions);
    }

    @PostMapping("/update-overdue-status")
    public ResponseEntity<Void> updateOverdueStatuses() {
        transactionService.updateOverdueStatuses();
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTransaction(@PathVariable Long id) {
        transactionService.deleteTransaction(id);
        return ResponseEntity.noContent().build();
    }
}
