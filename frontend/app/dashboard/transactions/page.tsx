"use client";

import { useState, useEffect } from "react";
import {
  ArrowLeftRight,
  Search,
  Calendar,
  User,
  BookOpen,
  CheckCircle,
  Clock,
  AlertCircle,
  Plus,
  RotateCcw,
  Eye,
  X,
  Loader2,
  CalendarPlus,
  Trash2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { transactionsAPI, membersAPI, booksAPI } from "@/lib/api";
import type { BorrowTransaction, Member, Book } from "@/types/library";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<BorrowTransaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<
    BorrowTransaction[]
  >([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Modal states
  const [showBorrowModal, setShowBorrowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] =
    useState<BorrowTransaction | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form data
  const [formData, setFormData] = useState({
    memberId: 0,
    bookId: 0,
    borrowDays: 14,
    notes: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    let filtered = transactions;

    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.memberName.toLowerCase().includes(query) ||
          t.bookTitle.toLowerCase().includes(query)
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((t) => t.status === statusFilter);
    }

    setFilteredTransactions(filtered);
  }, [searchQuery, statusFilter, transactions]);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [transactionsData, membersData, booksData] = await Promise.all([
        transactionsAPI.getAll(),
        membersAPI.getAll(),
        booksAPI.getAll(),
      ]);
      setTransactions(transactionsData);
      setFilteredTransactions(transactionsData);
      setMembers(membersData);
      setBooks(booksData);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Failed to fetch data");
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const config = {
      BORROWED: {
        color:
          "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
        icon: Clock,
      },
      RETURNED: {
        color:
          "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300",
        icon: CheckCircle,
      },
      OVERDUE: {
        color: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300",
        icon: AlertCircle,
      },
      LOST: {
        color: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
        icon: AlertCircle,
      },
    };

    const { color, icon: Icon } =
      config[status as keyof typeof config] || config.BORROWED;

    return (
      <Badge className={`${color} flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {status}
      </Badge>
    );
  };

  const handleBorrowBook = () => {
    setFormData({
      memberId: 0,
      bookId: 0,
      borrowDays: 14,
      notes: "",
    });
    setShowBorrowModal(true);
    setError(null);
  };

  const handleViewTransaction = (transaction: BorrowTransaction) => {
    setSelectedTransaction(transaction);
    setShowViewModal(true);
  };

  const handleSubmitBorrow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.memberId || !formData.bookId) {
      setError("Please select both member and book");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await transactionsAPI.borrow(formData);
      await fetchData();
      setShowBorrowModal(false);
      setFormData({
        memberId: 0,
        bookId: 0,
        borrowDays: 14,
        notes: "",
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create transaction"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReturnBook = async (transactionId: number) => {
    if (!confirm("Mark this book as returned?")) return;

    try {
      await transactionsAPI.return(transactionId);
      await fetchData();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to return book");
    }
  };

  const handleExtendDueDate = async (transactionId: number) => {
    const days = prompt("Enter number of days to extend (default: 7):");
    const extendDays = days ? parseInt(days) : 7;

    if (isNaN(extendDays) || extendDays < 1) {
      alert("Invalid number of days");
      return;
    }

    try {
      await transactionsAPI.extend(transactionId, extendDays);
      await fetchData();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to extend due date");
    }
  };

  const handleDeleteTransaction = async (transactionId: number) => {
    if (!confirm("Are you sure you want to delete this transaction?")) return;

    try {
      await transactionsAPI.delete(transactionId);
      await fetchData();
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Failed to delete transaction"
      );
    }
  };

  const closeModals = () => {
    setShowBorrowModal(false);
    setShowViewModal(false);
    setSelectedTransaction(null);
    setError(null);
  };

  const getAvailableBooks = () => {
    return books.filter((book) => book.availableQuantity > 0);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900 dark:text-white">
              Borrow Transactions
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Manage book borrowing and returns
            </p>
          </div>
          <Button
            onClick={handleBorrowBook}
            className="bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 rounded-xl"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Borrow
          </Button>
        </div>

        {/* Search and Filters */}
        <div className="mb-6">
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4">
            <div className="flex flex-col lg:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search by member or book..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 rounded-xl"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm"
              >
                <option value="all">All Status</option>
                <option value="BORROWED">Borrowed</option>
                <option value="RETURNED">Returned</option>
                <option value="OVERDUE">Overdue</option>
                <option value="LOST">Lost</option>
              </select>
            </div>
          </div>
        </div>

        {/* Transactions List */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            <p className="text-gray-500 dark:text-gray-400 mt-4">
              Loading transactions...
            </p>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-12 text-center">
            <ArrowLeftRight className="h-12 w-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">
              No transactions found
            </p>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Member
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Book
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Borrow Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Due Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredTransactions.map((transaction) => (
                    <tr
                      key={transaction.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <User className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {transaction.memberName}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <BookOpen className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-900 dark:text-white">
                            {transaction.bookTitle}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {new Date(
                              transaction.borrowDate
                            ).toLocaleDateString()}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {new Date(transaction.dueDate).toLocaleDateString()}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(transaction.status)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleViewTransaction(transaction)}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                          </button>
                          {transaction.status === "BORROWED" && (
                            <>
                              <button
                                onClick={() =>
                                  handleExtendDueDate(transaction.id)
                                }
                                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                                title="Extend Due Date"
                              >
                                <CalendarPlus className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                              </button>
                              <button
                                onClick={() => handleReturnBook(transaction.id)}
                                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                                title="Return Book"
                              >
                                <RotateCcw className="h-4 w-4 text-green-600 dark:text-green-400" />
                              </button>
                            </>
                          )}
                          {transaction.status === "OVERDUE" && (
                            <button
                              onClick={() => handleReturnBook(transaction.id)}
                              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                              title="Return Book"
                            >
                              <RotateCcw className="h-4 w-4 text-red-600 dark:text-red-400" />
                            </button>
                          )}
                          <button
                            onClick={() =>
                              handleDeleteTransaction(transaction.id)
                            }
                            className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                            title="Delete Transaction"
                          >
                            <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Borrow Modal */}
      {showBorrowModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-800">
            <div className="sticky top-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                New Borrow Transaction
              </h2>
              <button
                onClick={closeModals}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmitBorrow} className="p-6 space-y-4">
              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                  <p className="text-sm text-red-600 dark:text-red-400">
                    {error}
                  </p>
                </div>
              )}

              <div>
                <Label htmlFor="member">Member *</Label>
                <select
                  id="member"
                  required
                  value={formData.memberId}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      memberId: parseInt(e.target.value),
                    })
                  }
                  className="w-full mt-1 px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-gray-400 dark:focus:ring-gray-600"
                >
                  <option value="0">Select a member</option>
                  {members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.username} - {member.memberId}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="book">Book *</Label>
                <select
                  id="book"
                  required
                  value={formData.bookId}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      bookId: parseInt(e.target.value),
                    })
                  }
                  className="w-full mt-1 px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-gray-400 dark:focus:ring-gray-600"
                >
                  <option value="0">Select a book</option>
                  {getAvailableBooks().map((book) => (
                    <option key={book.id} value={book.id}>
                      {book.title} - {book.author} (Available:{" "}
                      {book.availableQuantity})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="borrowDays">Borrow Period (Days)</Label>
                <Input
                  id="borrowDays"
                  type="number"
                  min="1"
                  max="90"
                  value={formData.borrowDays}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      borrowDays: parseInt(e.target.value),
                    })
                  }
                  className="mt-1 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 rounded-xl"
                />
              </div>

              <div>
                <Label htmlFor="notes">Notes</Label>
                <textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  rows={3}
                  className="w-full mt-1 px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-gray-400 dark:focus:ring-gray-600"
                  placeholder="Optional notes..."
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  onClick={closeModals}
                  variant="outline"
                  className="flex-1 rounded-xl"
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 rounded-xl"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Borrow"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Transaction Modal */}
      {showViewModal && selectedTransaction && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-800">
            <div className="sticky top-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Transaction Details
              </h2>
              <button
                onClick={closeModals}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Status
                </span>
                {getStatusBadge(selectedTransaction.status)}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                    Member
                  </p>
                  <div className="flex items-center">
                    <User className="h-4 w-4 text-gray-400 mr-2" />
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {selectedTransaction.memberName}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                    Book
                  </p>
                  <div className="flex items-center">
                    <BookOpen className="h-4 w-4 text-gray-400 mr-2" />
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {selectedTransaction.bookTitle}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                    Borrow Date
                  </p>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                    <p className="text-sm text-gray-900 dark:text-white">
                      {new Date(
                        selectedTransaction.borrowDate
                      ).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                    Due Date
                  </p>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                    <p className="text-sm text-gray-900 dark:text-white">
                      {new Date(
                        selectedTransaction.dueDate
                      ).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {selectedTransaction.returnDate && (
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                      Return Date
                    </p>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                      <p className="text-sm text-gray-900 dark:text-white">
                        {new Date(
                          selectedTransaction.returnDate
                        ).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                )}

                {selectedTransaction.daysOverdue > 0 && (
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                      Days Overdue
                    </p>
                    <div className="flex items-center">
                      <AlertCircle className="h-4 w-4 text-red-500 mr-2" />
                      <p className="text-sm font-medium text-red-600 dark:text-red-400">
                        {selectedTransaction.daysOverdue} days
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {selectedTransaction.notes && (
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                    Notes
                  </p>
                  <p className="text-sm text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                    {selectedTransaction.notes}
                  </p>
                </div>
              )}

              <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
                {selectedTransaction.status === "BORROWED" && (
                  <>
                    <Button
                      onClick={() => {
                        handleExtendDueDate(selectedTransaction.id);
                        closeModals();
                      }}
                      variant="outline"
                      className="flex-1 rounded-xl"
                    >
                      <CalendarPlus className="h-4 w-4 mr-2" />
                      Extend Due Date
                    </Button>
                    <Button
                      onClick={() => {
                        handleReturnBook(selectedTransaction.id);
                        closeModals();
                      }}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white rounded-xl"
                    >
                      <RotateCcw className="h-4 w-4 mr-2" />
                      Mark as Returned
                    </Button>
                  </>
                )}
                {selectedTransaction.status === "OVERDUE" && (
                  <Button
                    onClick={() => {
                      handleReturnBook(selectedTransaction.id);
                      closeModals();
                    }}
                    className="w-full bg-red-600 hover:bg-red-700 text-white rounded-xl"
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Mark as Returned
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
