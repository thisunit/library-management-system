"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Users, Clock, AlertCircle, BookMarked } from "lucide-react";
import { useEffect, useState } from "react";
import { booksAPI, membersAPI, transactionsAPI, finesAPI } from "@/lib/api";
import type { Book, BorrowTransaction } from "@/types/library";
import Link from "next/link";

interface LibraryStats {
  totalBooks: number;
  availableBooks: number;
  activeMembers: number;
  overdueBooks: number;
  pendingFines: number;
  activeTransactions: number;
}

export default function LibraryDashboard() {
  const [stats, setStats] = useState<LibraryStats>({
    totalBooks: 0,
    availableBooks: 0,
    activeMembers: 0,
    overdueBooks: 0,
    pendingFines: 0,
    activeTransactions: 0,
  });
  const [loading, setLoading] = useState(true);
  const [recentTransactions, setRecentTransactions] = useState<
    BorrowTransaction[]
  >([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [books, members, transactions, overdue, fines, active] =
          await Promise.all([
            booksAPI.getAll(),
            membersAPI.getActive(),
            transactionsAPI.getAll(),
            transactionsAPI.getOverdue(),
            finesAPI.getPending(),
            transactionsAPI.getActive(),
          ]);

        const availableCount = books.filter(
          (book: Book) => book.availableQuantity > 0
        ).length;

        setStats({
          totalBooks: books.length,
          availableBooks: availableCount,
          activeMembers: members.length,
          overdueBooks: overdue.length,
          pendingFines: fines.length,
          activeTransactions: active.length,
        });

        // Get recent transactions (last 5)
        setRecentTransactions(transactions.slice(0, 5));
      } catch (error) {
        console.error("Failed to fetch library stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      name: "Total Books",
      value: stats.totalBooks,
      description: `${stats.availableBooks} available`,
      icon: BookOpen,
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-900/30",
    },
    {
      name: "Active Members",
      value: stats.activeMembers,
      description: "Registered members",
      icon: Users,
      color: "text-green-600",
      bgColor: "bg-green-100 dark:bg-green-900/30",
    },
    {
      name: "Active Loans",
      value: stats.activeTransactions,
      description: "Currently borrowed",
      icon: BookMarked,
      color: "text-purple-600",
      bgColor: "bg-purple-100 dark:bg-purple-900/30",
    },
    {
      name: "Overdue Books",
      value: stats.overdueBooks,
      description: "Need attention",
      icon: AlertCircle,
      color: "text-red-600",
      bgColor: "bg-red-100 dark:bg-red-900/30",
    },
  ];

  const statusColors: Record<string, string> = {
    BORROWED: "bg-blue-100 text-blue-800",
    RETURNED: "bg-green-100 text-green-800",
    OVERDUE: "bg-red-100 text-red-800",
    LOST: "bg-gray-100 text-gray-800",
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-t-transparent border-gray-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Library Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Welcome to the Library Management System
        </p>
      </div>

      {/* Quick Stats */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="backdrop-blur-xl bg-white/70 dark:bg-slate-900/70 border-0 shadow-lg hover:shadow-xl transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      {stat.name}
                    </p>
                    <h3 className="text-3xl font-bold mt-2">{stat.value}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {stat.description}
                    </p>
                  </div>
                  <div className={`${stat.bgColor} p-3 rounded-full`}>
                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Recent Activity */}
      <motion.div
        className="space-y-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Recent Transactions</h2>
          <Badge variant="outline" className="text-xs">
            Last 5 activities
          </Badge>
        </div>

        {recentTransactions.length > 0 ? (
          <div className="space-y-3">
            {recentTransactions.map((transaction) => (
              <Card
                key={transaction.id}
                className="backdrop-blur-xl bg-white/70 dark:bg-slate-900/70 border-0 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                        <BookMarked className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">
                          {transaction.bookTitle ||
                            `Book ID: ${transaction.bookId}`}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Member ID: {transaction.memberId}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end space-y-1">
                      <Badge
                        className={
                          statusColors[transaction.status] ||
                          "bg-blue-100 text-blue-800"
                        }
                      >
                        {transaction.status}
                      </Badge>
                      <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                        <Clock className="h-3 w-3 mr-1" />
                        Due:{" "}
                        {new Date(transaction.dueDate).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="backdrop-blur-xl bg-white/70 dark:bg-slate-900/70 border-0 shadow-lg">
            <CardContent className="p-8 text-center">
              <BookMarked className="h-12 w-12 mx-auto text-gray-400 mb-3" />
              <p className="text-gray-600 dark:text-gray-400">
                No recent transactions
              </p>
            </CardContent>
          </Card>
        )}
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        className="space-y-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <h2 className="text-xl font-semibold">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href="/dashboard/books">
            <Card className="backdrop-blur-xl bg-white/70 dark:bg-slate-900/70 border-0 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer hover:scale-105">
              <CardContent className="p-6 text-center">
                <BookOpen className="h-8 w-8 mx-auto mb-3 text-blue-600" />
                <h3 className="font-semibold mb-1">Browse Books</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Explore our collection
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/dashboard/members">
            <Card className="backdrop-blur-xl bg-white/70 dark:bg-slate-900/70 border-0 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer hover:scale-105">
              <CardContent className="p-6 text-center">
                <Users className="h-8 w-8 mx-auto mb-3 text-green-600" />
                <h3 className="font-semibold mb-1">Manage Members</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  View and update members
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/dashboard/overdue">
            <Card className="backdrop-blur-xl bg-white/70 dark:bg-slate-900/70 border-0 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer hover:scale-105">
              <CardContent className="p-6 text-center">
                <AlertCircle className="h-8 w-8 mx-auto mb-3 text-red-600" />
                <h3 className="font-semibold mb-1">View Overdue</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Check overdue returns
                </p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
