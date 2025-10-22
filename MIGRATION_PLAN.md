# Library Management System - Migration Plan

## Overview

Transform the authentication service into a Library Management System with full CRUD operations.

## Database Schema

### 1. Users/Members (Existing + Enhanced)

- Keep existing User entity for authentication
- Add Member entity extending User for library members
- Fields: membershipType, membershipExpiryDate, address, phoneNumber

### 2. Books

- id (Primary Key)
- isbn (Unique)
- title
- author
- publisher
- publicationYear
- category/genre
- totalQuantity
- availableQuantity
- description
- createdAt, updatedAt

### 3. BorrowTransaction

- id (Primary Key)
- memberId (Foreign Key -> Member)
- bookId (Foreign Key -> Book)
- borrowDate
- dueDate
- returnDate (nullable)
- status (BORROWED, RETURNED, OVERDUE)
- createdAt, updatedAt

### 4. Fine

- id (Primary Key)
- transactionId (Foreign Key -> BorrowTransaction)
- memberId (Foreign Key -> Member)
- amount
- reason (OVERDUE, DAMAGE, LOST)
- status (PENDING, PAID, WAIVED)
- issuedDate
- paidDate (nullable)
- createdAt, updatedAt

## Implementation Steps

### Phase 1: Database Entities ✓ (Current Step)

- [ ] Create Book entity
- [ ] Create Member entity (extends User)
- [ ] Create BorrowTransaction entity
- [ ] Create Fine entity
- [ ] Create necessary enums (MembershipType, TransactionStatus, FineStatus, FineReason)

### Phase 2: Repositories

- [ ] Create BookRepository
- [ ] Create MemberRepository
- [ ] Create BorrowTransactionRepository
- [ ] Create FineRepository

### Phase 3: DTOs (Data Transfer Objects)

- [ ] Book DTOs (CreateBookDTO, UpdateBookDTO, BookResponseDTO)
- [ ] Member DTOs
- [ ] Transaction DTOs
- [ ] Fine DTOs

### Phase 4: Services

- [ ] BookService (CRUD operations)
- [ ] MemberService (CRUD operations)
- [ ] BorrowTransactionService (Borrow, Return, Extend)
- [ ] FineService (Calculate, Record, Payment)

### Phase 5: Controllers

- [ ] BookController
- [ ] MemberController
- [ ] TransactionController
- [ ] FineController

### Phase 6: Business Logic

- [ ] Auto-calculate fines for overdue books
- [ ] Prevent borrowing if member has unpaid fines
- [ ] Update book availability on borrow/return
- [ ] Send notifications (optional)

### Phase 7: Frontend (Optional)

- [ ] Update frontend pages for library management
- [ ] Create book catalog view
- [ ] Create member dashboard
- [ ] Create transaction management
- [ ] Create fine management

---

## Current Status: Phase 1 - Starting with Entities

Ready to proceed?
