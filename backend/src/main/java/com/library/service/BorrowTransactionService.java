package com.library.service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.library.dto.BorrowRequestDTO;
import com.library.dto.TransactionResponseDTO;
import com.library.entity.Book;
import com.library.entity.BorrowTransaction;
import com.library.entity.Member;
import com.library.entity.TransactionStatus;
import com.library.repository.BookRepository;
import com.library.repository.BorrowTransactionRepository;
import com.library.repository.MemberRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class BorrowTransactionService {

    private final BorrowTransactionRepository transactionRepository;
    private final BookRepository bookRepository;
    private final MemberRepository memberRepository;
    private static final int DEFAULT_BORROW_DAYS = 14;

    @Transactional
    public TransactionResponseDTO borrowBook(BorrowRequestDTO request) {
        Member member = memberRepository.findById(request.getMemberId())
                .orElseThrow(() -> new RuntimeException("Member not found with id: " + request.getMemberId()));

        Book book = bookRepository.findById(request.getBookId())
                .orElseThrow(() -> new RuntimeException("Book not found with id: " + request.getBookId()));

        // Validations
        if (!member.canBorrowBooks()) {
            throw new RuntimeException("Member cannot borrow books. Check membership status or book limit.");
        }

        if (!book.isAvailable()) {
            throw new RuntimeException("Book is not available for borrowing");
        }

        // Create transaction
        int borrowDays = request.getBorrowDays() != null ? request.getBorrowDays() : DEFAULT_BORROW_DAYS;
        LocalDate borrowDate = LocalDate.now();
        LocalDate dueDate = borrowDate.plusDays(borrowDays);

        BorrowTransaction transaction = BorrowTransaction.builder()
                .member(member)
                .book(book)
                .borrowDate(borrowDate)
                .dueDate(dueDate)
                .status(TransactionStatus.BORROWED)
                .notes(request.getNotes())
                .build();

        // Update book availability
        book.decreaseAvailableQuantity();
        bookRepository.save(book);

        // Update member borrow count
        member.incrementBorrowedBooks();
        memberRepository.save(member);

        transaction = transactionRepository.save(transaction);
        return mapToResponseDTO(transaction);
    }

    @Transactional
    public TransactionResponseDTO returnBook(Long transactionId) {
        BorrowTransaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new RuntimeException("Transaction not found with id: " + transactionId));

        if (transaction.isReturned()) {
            throw new RuntimeException("Book already returned");
        }

        // Mark as returned
        transaction.markAsReturned();

        // Update book availability
        Book book = transaction.getBook();
        book.increaseAvailableQuantity();
        bookRepository.save(book);

        // Update member borrow count
        Member member = transaction.getMember();
        member.decrementBorrowedBooks();
        memberRepository.save(member);

        transaction = transactionRepository.save(transaction);
        return mapToResponseDTO(transaction);
    }

    @Transactional
    public TransactionResponseDTO extendDueDate(Long transactionId, Integer additionalDays) {
        BorrowTransaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new RuntimeException("Transaction not found with id: " + transactionId));

        if (transaction.isReturned()) {
            throw new RuntimeException("Cannot extend due date for returned book");
        }

        LocalDate newDueDate = transaction.getDueDate().plusDays(additionalDays);
        transaction.setDueDate(newDueDate);
        transaction.updateStatus();

        transaction = transactionRepository.save(transaction);
        return mapToResponseDTO(transaction);
    }

    public List<TransactionResponseDTO> getAllTransactions() {
        return transactionRepository.findAll().stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    public TransactionResponseDTO getTransactionById(Long id) {
        BorrowTransaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Transaction not found with id: " + id));
        return mapToResponseDTO(transaction);
    }

    public List<TransactionResponseDTO> getTransactionsByMemberId(Long memberId) {
        return transactionRepository.findByMemberId(memberId).stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    public List<TransactionResponseDTO> getTransactionsByBookId(Long bookId) {
        return transactionRepository.findByBookId(bookId).stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    public List<TransactionResponseDTO> getActiveTransactions() {
        return transactionRepository.findByStatus(TransactionStatus.BORROWED).stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    public List<TransactionResponseDTO> getOverdueTransactions() {
        return transactionRepository.findOverdueTransactions(LocalDate.now()).stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public void updateOverdueStatuses() {
        List<BorrowTransaction> overdueTransactions = transactionRepository.findOverdueTransactions(LocalDate.now());
        for (BorrowTransaction transaction : overdueTransactions) {
            transaction.updateStatus();
        }
        transactionRepository.saveAll(overdueTransactions);
    }

    @Transactional
    public void deleteTransaction(Long id) {
        BorrowTransaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Transaction not found with id: " + id));
        
        // If book is still borrowed, make it available again
        if (transaction.getStatus() == TransactionStatus.BORROWED || 
            transaction.getStatus() == TransactionStatus.OVERDUE) {
            Book book = transaction.getBook();
            book.increaseAvailableQuantity();
            bookRepository.save(book);
        }
        
        transactionRepository.delete(transaction);
    }

    private TransactionResponseDTO mapToResponseDTO(BorrowTransaction transaction) {
        return TransactionResponseDTO.builder()
                .id(transaction.getId())
                .memberId(transaction.getMember().getId())
                .memberName(transaction.getMember().getUsername())
                .bookId(transaction.getBook().getId())
                .bookTitle(transaction.getBook().getTitle())
                .borrowDate(transaction.getBorrowDate())
                .dueDate(transaction.getDueDate())
                .returnDate(transaction.getReturnDate())
                .status(transaction.getStatus())
                .notes(transaction.getNotes())
                .daysOverdue(transaction.getDaysOverdue())
                .createdAt(transaction.getCreatedAt())
                .updatedAt(transaction.getUpdatedAt())
                .build();
    }
}
