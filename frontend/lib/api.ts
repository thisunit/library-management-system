import type {
  Book,
  Member,
  BorrowTransaction,
  Fine,
  BookFormData,
  MemberFormData,
  BorrowRequestData,
} from "@/types/library";
import { getSession } from "next-auth/react";

// Library Management System API functions

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.API_BASE_URL ||
  "http://localhost:8081";

// Generic fetch helper
async function fetchAPI<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  // Get the session to retrieve the access token
  const session = await getSession();
  const token = session?.user?.accessToken;

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || `API Error: ${response.status}`);
  }

  // Handle empty responses (like DELETE 204 No Content)
  const text = await response.text();
  return text ? JSON.parse(text) : ({} as T);
}

// Books API
export const booksAPI = {
  getAll: () => fetchAPI<Book[]>("/api/books"),
  getById: (id: number) => fetchAPI<Book>(`/api/books/${id}`),
  getByIsbn: (isbn: string) => fetchAPI<Book>(`/api/books/isbn/${isbn}`),
  search: (params: { title?: string; author?: string; category?: string }) => {
    const queryParams = new URLSearchParams(
      Object.entries(params).filter(([, value]) => value !== undefined) as [
        string,
        string
      ][]
    ).toString();
    return fetchAPI<Book[]>(`/api/books/search?${queryParams}`);
  },
  getAvailable: () => fetchAPI<Book[]>("/api/books/available"),
  create: (data: BookFormData) =>
    fetchAPI<Book>("/api/books", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: number, data: BookFormData) =>
    fetchAPI<Book>(`/api/books/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id: number) =>
    fetchAPI<void>(`/api/books/${id}`, {
      method: "DELETE",
    }),
};

// Members API
export const membersAPI = {
  getAll: () => fetchAPI<Member[]>("/api/members"),
  getById: (id: number) => fetchAPI<Member>(`/api/members/${id}`),
  getByMemberId: (memberId: string) =>
    fetchAPI<Member>(`/api/members/member-id/${memberId}`),
  getActive: () => fetchAPI<Member[]>("/api/members/active"),
  create: (data: MemberFormData) =>
    fetchAPI<Member>("/api/members", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: number, data: Partial<MemberFormData>) =>
    fetchAPI<Member>(`/api/members/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deactivate: (id: number) =>
    fetchAPI<void>(`/api/members/${id}/deactivate`, {
      method: "PUT",
    }),
  delete: (id: number) =>
    fetchAPI<void>(`/api/members/${id}`, {
      method: "DELETE",
    }),
};

// Transactions API
export const transactionsAPI = {
  getAll: () => fetchAPI<BorrowTransaction[]>("/api/transactions"),
  getById: (id: number) =>
    fetchAPI<BorrowTransaction>(`/api/transactions/${id}`),
  getByMember: (memberId: number) =>
    fetchAPI<BorrowTransaction[]>(`/api/transactions/member/${memberId}`),
  getByBook: (bookId: number) =>
    fetchAPI<BorrowTransaction[]>(`/api/transactions/book/${bookId}`),
  getActive: () => fetchAPI<BorrowTransaction[]>("/api/transactions/active"),
  getOverdue: () => fetchAPI<BorrowTransaction[]>("/api/transactions/overdue"),
  borrow: (data: BorrowRequestData) =>
    fetchAPI<BorrowTransaction>("/api/transactions/borrow", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  return: (id: number) =>
    fetchAPI<BorrowTransaction>(`/api/transactions/${id}/return`, {
      method: "PUT",
    }),
  extend: (id: number, days: number = 7) =>
    fetchAPI<BorrowTransaction>(`/api/transactions/${id}/extend?days=${days}`, {
      method: "PUT",
    }),
  delete: (id: number) =>
    fetchAPI<void>(`/api/transactions/${id}`, {
      method: "DELETE",
    }),
  updateOverdueStatus: () =>
    fetchAPI<void>("/api/transactions/update-overdue-status", {
      method: "POST",
    }),
};

// Fines API
export const finesAPI = {
  getAll: () => fetchAPI<Fine[]>("/api/fines"),
  getById: (id: number) => fetchAPI<Fine>(`/api/fines/${id}`),
  getByMember: (memberId: number) =>
    fetchAPI<Fine[]>(`/api/fines/member/${memberId}`),
  getTotalByMember: (memberId: number) =>
    fetchAPI<number>(`/api/fines/member/${memberId}/total`),
  getPending: () => fetchAPI<Fine[]>("/api/fines/pending"),
  create: (data: {
    transactionId: number;
    memberId: number;
    amount: number;
    reason: string;
    description?: string;
  }) =>
    fetchAPI<Fine>("/api/fines", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  createOverdue: (transactionId: number) =>
    fetchAPI<Fine>(`/api/fines/overdue/${transactionId}`, {
      method: "POST",
    }),
  markAsPaid: (id: number) =>
    fetchAPI<Fine>(`/api/fines/${id}/pay`, {
      method: "PUT",
    }),
  waive: (id: number, reason: string) =>
    fetchAPI<Fine>(
      `/api/fines/${id}/waive?reason=${encodeURIComponent(reason)}`,
      {
        method: "PUT",
      }
    ),
  delete: (id: number) =>
    fetchAPI<void>(`/api/fines/${id}`, {
      method: "DELETE",
    }),
  generateOverdue: () =>
    fetchAPI<void>("/api/fines/generate-overdue", {
      method: "POST",
    }),
};
