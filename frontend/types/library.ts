// Library Management System Types

export interface Book {
  id: number;
  isbn: string;
  title: string;
  author: string;
  publisher?: string;
  publicationYear?: number;
  category?: string;
  totalQuantity: number;
  availableQuantity: number;
  description?: string;
  createdAt: string;
  updatedAt?: string;
  available: boolean;
}

export interface Member {
  id: number;
  username: string;
  email: string;
  phoneNumber?: string;
  memberId: string;
  membershipType: "BASIC" | "PREMIUM" | "STUDENT" | "SENIOR";
  membershipStartDate?: string;
  membershipExpiryDate?: string;
  address?: string;
  dateOfBirth?: string;
  emergencyContact?: string;
  maxBooksAllowed: number;
  currentBooksBorrowed: number;
  active: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface BorrowTransaction {
  id: number;
  memberId: number;
  memberName: string;
  bookId: number;
  bookTitle: string;
  borrowDate: string;
  dueDate: string;
  returnDate?: string;
  status: "BORROWED" | "RETURNED" | "OVERDUE" | "LOST";
  notes?: string;
  daysOverdue: number;
  createdAt: string;
  updatedAt?: string;
}

export interface Fine {
  id: number;
  transactionId: number;
  memberId: number;
  memberName: string;
  amount: number;
  reason: "OVERDUE" | "DAMAGE" | "LOST" | "OTHER";
  status: "PENDING" | "PAID" | "WAIVED" | "CANCELLED";
  issuedDate: string;
  paidDate?: string;
  description?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface BookFormData {
  isbn: string;
  title: string;
  author: string;
  publisher?: string;
  publicationYear?: number;
  category?: string;
  totalQuantity: number;
  availableQuantity: number;
  description?: string;
}

export interface MemberFormData {
  username: string;
  password: string;
  email: string;
  phoneNumber?: string;
  memberId: string;
  membershipType: "BASIC" | "PREMIUM" | "STUDENT" | "SENIOR";
  membershipStartDate?: string;
  membershipExpiryDate?: string;
  address?: string;
  dateOfBirth?: string;
  emergencyContact?: string;
  maxBooksAllowed?: number;
}

export interface BorrowRequestData {
  memberId: number;
  bookId: number;
  borrowDays?: number;
  notes?: string;
}
