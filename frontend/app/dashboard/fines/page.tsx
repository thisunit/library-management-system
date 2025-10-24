"use client";

import { useState, useEffect } from "react";
import {
  Search,
  DollarSign,
  AlertCircle,
  CheckCircle,
  Plus,
  X,
  Loader2,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { finesAPI, membersAPI, transactionsAPI } from "@/lib/api";
import type { Fine, Member, BorrowTransaction } from "@/types/library";

export default function FinesPage() {
  const [fines, setFines] = useState<Fine[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [transactions, setTransactions] = useState<BorrowTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [showAddModal, setShowAddModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    memberId: 0,
    transactionId: 0,
    amount: 0,
    reason: "OVERDUE",
    description: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null); // Clear errors when fetching
      const [finesData, membersData, transactionsData] = await Promise.all([
        finesAPI.getAll(),
        membersAPI.getAll(),
        transactionsAPI.getAll(),
      ]);
      setFines(finesData);
      setMembers(membersData);
      setTransactions(transactionsData);
    } catch (err) {
      setError("Failed to load data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePayFine = async (id: number) => {
    try {
      await finesAPI.markAsPaid(id);
      await fetchData();
    } catch (err) {
      console.error("Failed to mark fine as paid:", err);
    }
  };

  const handleWaiveFine = async (id: number) => {
    try {
      await finesAPI.waive(id, "");
      await fetchData();
    } catch (err) {
      console.error("Failed to waive fine:", err);
    }
  };

  const handleAddFine = () => {
    setShowAddModal(true);
    setFormData({
      memberId: 0,
      transactionId: 0,
      amount: 0,
      reason: "OVERDUE",
      description: "",
    });
    setError(null);
  };

  const handleSubmitAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const submitData: any = {
        memberId: formData.memberId,
        amount: formData.amount,
        reason: formData.reason,
      };

      if (formData.transactionId > 0) {
        submitData.transactionId = formData.transactionId;
      }

      if (formData.description.trim()) {
        submitData.description = formData.description;
      }

      await finesAPI.create(submitData);
      await fetchData();
      closeModals();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to create fine");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteFine = async (id: number) => {
    if (!confirm("Are you sure you want to delete this fine?")) return;

    try {
      await finesAPI.delete(id);
      await fetchData();
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to delete fine";
      console.error("Failed to delete fine:", errorMessage);
      alert("Error: " + errorMessage);
    }
  };
  const closeModals = () => {
    setShowAddModal(false);
    setError(null);
  };

  const filteredFines = fines.filter((fine) => {
    const matchesSearch = fine.memberName
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "ALL" || fine.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalFines = fines.reduce((sum, fine) => sum + fine.amount, 0);
  const paidFines = fines
    .filter((fine) => fine.status === "PAID")
    .reduce((sum, fine) => sum + fine.amount, 0);
  const outstandingFines = fines
    .filter((fine) => fine.status === "PENDING")
    .reduce((sum, fine) => sum + fine.amount, 0);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Fines</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage library fines and payments
          </p>
        </div>
        <Button
          onClick={handleAddFine}
          className="flex items-center gap-2 bg-gray-900 text-white hover:bg-gray-800 rounded-xl px-4 py-2"
        >
          <Plus className="h-4 w-4" />
          Add Fine
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
              <DollarSign className="h-5 w-5 text-gray-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Fines</p>
              <p className="text-xl font-semibold text-gray-900">
                ${totalFines.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Paid</p>
              <p className="text-xl font-semibold text-gray-900">
                ${paidFines.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
              <AlertCircle className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Outstanding</p>
              <p className="text-xl font-semibold text-gray-900">
                ${outstandingFines.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by member name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 rounded-xl border-gray-200"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setStatusFilter("ALL")}
              className={`rounded-xl px-4 py-2 ${
                statusFilter === "ALL"
                  ? "bg-gray-900 text-white"
                  : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
              }`}
            >
              All
            </Button>
            <Button
              onClick={() => setStatusFilter("PENDING")}
              className={`rounded-xl px-4 py-2 ${
                statusFilter === "PENDING"
                  ? "bg-gray-900 text-white"
                  : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
              }`}
            >
              Pending
            </Button>
            <Button
              onClick={() => setStatusFilter("PAID")}
              className={`rounded-xl px-4 py-2 ${
                statusFilter === "PAID"
                  ? "bg-gray-900 text-white"
                  : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
              }`}
            >
              Paid
            </Button>
            <Button
              onClick={() => setStatusFilter("WAIVED")}
              className={`rounded-xl px-4 py-2 ${
                statusFilter === "WAIVED"
                  ? "bg-gray-900 text-white"
                  : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
              }`}
            >
              Waived
            </Button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center p-12">
            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          </div>
        ) : error ? (
          <div className="flex items-center justify-center p-12">
            <p className="text-red-600">{error}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Member
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Reason
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Issue Date
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredFines.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-8 text-center text-gray-500"
                    >
                      No fines found
                    </td>
                  </tr>
                ) : (
                  filteredFines.map((fine) => (
                    <tr key={fine.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {fine.memberName}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${fine.amount.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {fine.reason}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge
                          className={`rounded-full px-3 py-1 text-xs ${
                            fine.status === "PAID"
                              ? "bg-green-100 text-green-800"
                              : fine.status === "WAIVED"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {fine.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(fine.issuedDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          {fine.status === "PENDING" && (
                            <>
                              <Button
                                onClick={() => handlePayFine(fine.id)}
                                className="text-xs px-3 py-1 bg-green-600 text-white hover:bg-green-700 rounded-lg"
                              >
                                Mark Paid
                              </Button>
                              <Button
                                onClick={() => handleWaiveFine(fine.id)}
                                className="text-xs px-3 py-1 bg-blue-600 text-white hover:bg-blue-700 rounded-lg"
                              >
                                Waive
                              </Button>
                            </>
                          )}
                          <Button
                            onClick={() => handleDeleteFine(fine.id)}
                            className="text-xs px-2 py-1 bg-red-600 text-white hover:bg-red-700 rounded-lg"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAddModal && (
        <div
          className="fixed inset-0 bg-gray-900/10 backdrop-blur-[2px] flex items-center justify-center z-50 p-4"
          onClick={closeModals}
        >
          <div
            className="bg-white rounded-2xl shadow-xl border border-gray-300 p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Add Fine</h3>
              <button
                onClick={closeModals}
                className="text-gray-400 hover:text-gray-600 transition-colors rounded-lg p-1 hover:bg-gray-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-start gap-2">
                <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
            <form onSubmit={handleSubmitAdd} className="space-y-4">
              <div>
                <Label
                  htmlFor="member"
                  className="text-sm font-medium text-gray-700"
                >
                  Member *
                </Label>
                <select
                  id="member"
                  value={formData.memberId}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      memberId: Number(e.target.value),
                    })
                  }
                  className="mt-1 block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900"
                  required
                >
                  <option value={0}>Select member</option>
                  {members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.username} ({member.email})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label
                  htmlFor="transaction"
                  className="text-sm font-medium text-gray-700"
                >
                  Transaction (Optional)
                </Label>
                <select
                  id="transaction"
                  value={formData.transactionId}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      transactionId: Number(e.target.value),
                    })
                  }
                  className="mt-1 block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900"
                >
                  <option value={0}>None</option>
                  {transactions.map((transaction) => (
                    <option key={transaction.id} value={transaction.id}>
                      {transaction.bookTitle} - {transaction.memberName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label
                  htmlFor="amount"
                  className="text-sm font-medium text-gray-700"
                >
                  Amount *
                </Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData({ ...formData, amount: Number(e.target.value) })
                  }
                  className="mt-1 rounded-xl border-gray-200"
                  required
                />
              </div>
              <div>
                <Label
                  htmlFor="reason"
                  className="text-sm font-medium text-gray-700"
                >
                  Reason *
                </Label>
                <select
                  id="reason"
                  value={formData.reason}
                  onChange={(e) =>
                    setFormData({ ...formData, reason: e.target.value })
                  }
                  className="mt-1 block w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900"
                  required
                >
                  <option value="OVERDUE">Overdue</option>
                  <option value="DAMAGE">Damage</option>
                  <option value="LOST">Lost</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <Label
                  htmlFor="description"
                  className="text-sm font-medium text-gray-700"
                >
                  Description
                </Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={3}
                  className="mt-1 rounded-xl border-gray-200"
                  placeholder="Additional notes..."
                />
              </div>
              <div className="flex gap-3 pt-6 border-t border-gray-100">
                <Button
                  type="button"
                  onClick={closeModals}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 rounded-xl font-medium transition-colors"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-2.5 bg-gray-900 text-white hover:bg-gray-800 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 font-medium transition-all"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Create Fine
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
