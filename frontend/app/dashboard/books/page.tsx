"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  X,
  Loader2,
  BookMarked,
  Calendar,
  Hash,
  User,
  CheckCircle,
  XCircle,
  Filter,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { booksAPI } from "@/lib/api";
import type { Book } from "@/types/library";

// Book categories
const BOOK_CATEGORIES = [
  "Fiction",
  "Non-Fiction",
  "Science",
  "Technology",
  "History",
  "Biography",
  "Children",
  "Young Adult",
  "Mystery",
  "Thriller",
  "Romance",
  "Fantasy",
  "Science Fiction",
  "Self-Help",
  "Business",
  "Art",
  "Poetry",
  "Drama",
  "Religion",
  "Philosophy",
  "Education",
  "Travel",
  "Health",
  "Cooking",
];

interface BookFormData {
  isbn: string;
  title: string;
  author: string;
  publisher: string;
  publicationYear: number;
  category: string;
  totalQuantity: number;
  availableQuantity: number;
}

export default function BooksManagement() {
  const [books, setBooks] = useState<Book[]>([]);
  const [filteredBooks, setFilteredBooks] = useState<Book[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [formData, setFormData] = useState<BookFormData>({
    isbn: "",
    title: "",
    author: "",
    publisher: "",
    publicationYear: new Date().getFullYear(),
    category: "",
    totalQuantity: 1,
    availableQuantity: 1,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Calculate statistics
  const stats = {
    total: books.length,
    available: books.filter((b) => b.availableQuantity > 0).length,
    outOfStock: books.filter((b) => b.availableQuantity === 0).length,
    totalCopies: books.reduce((sum, b) => sum + b.totalQuantity, 0),
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  useEffect(() => {
    let filtered = books;

    // Filter by search query
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (book) =>
          book.title.toLowerCase().includes(query) ||
          book.author.toLowerCase().includes(query) ||
          book.isbn.toLowerCase().includes(query) ||
          book.category?.toLowerCase().includes(query) ||
          book.publisher?.toLowerCase().includes(query)
      );
    }

    // Filter by category
    if (selectedCategory !== "all") {
      filtered = filtered.filter((book) => book.category === selectedCategory);
    }

    setFilteredBooks(filtered);
  }, [searchQuery, selectedCategory, books]);

  const fetchBooks = async () => {
    try {
      setIsLoading(true);
      const data = await booksAPI.getAll();
      setBooks(data);
      setFilteredBooks(data);
      setError(null);
    } catch (err) {
      setError("Failed to fetch books");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddBook = () => {
    setFormData({
      isbn: "",
      title: "",
      author: "",
      publisher: "",
      publicationYear: new Date().getFullYear(),
      category: "",
      totalQuantity: 1,
      availableQuantity: 1,
    });
    setShowAddModal(true);
    setError(null);
  };

  const handleEditBook = (book: Book) => {
    setSelectedBook(book);
    setFormData({
      isbn: book.isbn,
      title: book.title,
      author: book.author,
      publisher: book.publisher || "",
      publicationYear: book.publicationYear || new Date().getFullYear(),
      category: book.category || "",
      totalQuantity: book.totalQuantity,
      availableQuantity: book.availableQuantity,
    });
    setShowEditModal(true);
    setError(null);
  };

  const handleViewBook = (book: Book) => {
    setSelectedBook(book);
    setShowViewModal(true);
  };

  const handleSubmitAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await booksAPI.create(formData);
      await fetchBooks();
      setShowAddModal(false);
      setFormData({
        isbn: "",
        title: "",
        author: "",
        publisher: "",
        publicationYear: new Date().getFullYear(),
        category: "",
        totalQuantity: 1,
        availableQuantity: 1,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add book");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBook) return;

    setIsSubmitting(true);
    setError(null);

    try {
      await booksAPI.update(selectedBook.id, formData);
      await fetchBooks();
      setShowEditModal(false);
      setSelectedBook(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update book");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteBook = async (bookId: number) => {
    if (!confirm("Are you sure you want to delete this book?")) return;

    try {
      await booksAPI.delete(bookId);
      await fetchBooks();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete book");
    }
  };

  const closeModals = () => {
    setShowAddModal(false);
    setShowEditModal(false);
    setShowViewModal(false);
    setSelectedBook(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-800 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-3">
            <motion.div
              className="p-3 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/30"
              whileHover={{ scale: 1.05, rotate: 5 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              <BookOpen className="h-8 w-8 text-white" />
            </motion.div>
            <div>
              <h1 className="text-4xl font-black bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 dark:from-blue-400 dark:via-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
                Books Management
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Manage your library&apos;s book catalog
              </p>
            </div>
          </div>
        </motion.div>

        {/* Statistics Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6"
        >
          <motion.div
            whileHover={{
              y: -4,
              boxShadow: "0 20px 25px -5px rgba(59, 130, 246, 0.2)",
            }}
            className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Total Books</p>
                <p className="text-3xl font-bold mt-1">{stats.total}</p>
              </div>
              <BookOpen className="h-12 w-12 text-blue-200 opacity-80" />
            </div>
          </motion.div>

          <motion.div
            whileHover={{
              y: -4,
              boxShadow: "0 20px 25px -5px rgba(34, 197, 94, 0.2)",
            }}
            className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Available</p>
                <p className="text-3xl font-bold mt-1">{stats.available}</p>
              </div>
              <CheckCircle className="h-12 w-12 text-green-200 opacity-80" />
            </div>
          </motion.div>

          <motion.div
            whileHover={{
              y: -4,
              boxShadow: "0 20px 25px -5px rgba(239, 68, 68, 0.2)",
            }}
            className="bg-gradient-to-br from-red-500 to-red-600 rounded-2xl p-6 text-white shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-100 text-sm font-medium">Out of Stock</p>
                <p className="text-3xl font-bold mt-1">{stats.outOfStock}</p>
              </div>
              <XCircle className="h-12 w-12 text-red-200 opacity-80" />
            </div>
          </motion.div>

          <motion.div
            whileHover={{
              y: -4,
              boxShadow: "0 20px 25px -5px rgba(168, 85, 247, 0.2)",
            }}
            className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">
                  Total Copies
                </p>
                <p className="text-3xl font-bold mt-1">{stats.totalCopies}</p>
              </div>
              <Package className="h-12 w-12 text-purple-200 opacity-80" />
            </div>
          </motion.div>
        </motion.div>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-200/50 dark:border-gray-700/50 p-6">
            <div className="flex flex-col lg:flex-row gap-4">
              {/* Search */}
              <div className="flex-1 relative group">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                <Input
                  type="text"
                  placeholder="Search by title, author, ISBN, category, or publisher..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 h-12 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>

              {/* Category Filter */}
              <div className="relative group lg:w-64">
                <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors z-10" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="pl-12 h-12 w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all appearance-none cursor-pointer"
                >
                  <option value="all">All Categories</option>
                  {BOOK_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              {/* Add Button */}
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  onClick={handleAddBook}
                  className="h-12 px-6 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 text-white rounded-xl shadow-lg shadow-blue-500/30 transition-all"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Add New Book
                </Button>
              </motion.div>
            </div>

            {/* Active Filters Display */}
            {(searchQuery || selectedCategory !== "all") && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Active filters:
                  </span>
                  {searchQuery && (
                    <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 hover:bg-blue-200">
                      Search: {searchQuery}
                      <X
                        className="h-3 w-3 ml-1 cursor-pointer"
                        onClick={() => setSearchQuery("")}
                      />
                    </Badge>
                  )}
                  {selectedCategory !== "all" && (
                    <Badge className="bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300 hover:bg-purple-200">
                      Category: {selectedCategory}
                      <X
                        className="h-3 w-3 ml-1 cursor-pointer"
                        onClick={() => setSelectedCategory("all")}
                      />
                    </Badge>
                  )}
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedCategory("all");
                    }}
                    className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 ml-2"
                  >
                    Clear all
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Books Grid */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <Loader2 className="h-12 w-12 text-blue-600" />
            </motion.div>
            <p className="text-gray-600 dark:text-gray-400 mt-4">
              Loading books...
            </p>
          </div>
        ) : error ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-12 bg-red-50 dark:bg-red-950/30 rounded-2xl border border-red-200 dark:border-red-800"
          >
            <XCircle className="h-12 w-12 text-red-600 dark:text-red-400 mx-auto mb-3" />
            <p className="text-red-600 dark:text-red-400 font-medium">
              {error}
            </p>
          </motion.div>
        ) : filteredBooks.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-200 dark:border-gray-700"
          >
            <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400 text-lg font-medium">
              {searchQuery || selectedCategory !== "all"
                ? "No books found matching your filters"
                : "No books in the library yet"}
            </p>
            {(searchQuery || selectedCategory !== "all") && (
              <Button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                }}
                variant="outline"
                className="mt-4"
              >
                Clear filters
              </Button>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredBooks.map((book, index) => (
              <motion.div
                key={book.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: index * 0.05,
                  type: "spring",
                  stiffness: 300,
                }}
                whileHover={{ y: -8, transition: { duration: 0.2 } }}
              >
                <Card className="group h-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-gray-200/50 dark:border-gray-700/50 hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-300 overflow-hidden">
                  {/* Gradient overlay on hover */}
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  <CardHeader className="relative">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <CardTitle className="text-lg font-bold line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {book.title}
                      </CardTitle>
                      <motion.div
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        transition={{ type: "spring", stiffness: 400 }}
                      >
                        <Badge
                          variant={
                            book.availableQuantity > 0
                              ? "default"
                              : "destructive"
                          }
                          className="shrink-0 shadow-md"
                        >
                          {book.availableQuantity > 0 ? (
                            <CheckCircle className="h-3 w-3 mr-1" />
                          ) : (
                            <XCircle className="h-3 w-3 mr-1" />
                          )}
                          {book.availableQuantity > 0
                            ? "Available"
                            : "Out of Stock"}
                        </Badge>
                      </motion.div>
                    </div>
                  </CardHeader>

                  <CardContent className="relative">
                    <div className="space-y-3">
                      <motion.div
                        className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400"
                        whileHover={{ x: 4 }}
                      >
                        <User className="h-4 w-4 text-blue-500" />
                        <span className="line-clamp-1">{book.author}</span>
                      </motion.div>

                      <motion.div
                        className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400"
                        whileHover={{ x: 4 }}
                      >
                        <Hash className="h-4 w-4 text-green-500" />
                        <span className="line-clamp-1">ISBN: {book.isbn}</span>
                      </motion.div>

                      <motion.div
                        className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400"
                        whileHover={{ x: 4 }}
                      >
                        <BookMarked className="h-4 w-4 text-purple-500" />
                        <Badge variant="outline" className="text-xs">
                          {book.category || "N/A"}
                        </Badge>
                      </motion.div>

                      <motion.div
                        className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400"
                        whileHover={{ x: 4 }}
                      >
                        <Calendar className="h-4 w-4 text-orange-500" />
                        <span>{book.publicationYear || "N/A"}</span>
                      </motion.div>

                      <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700">
                        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                          Copies
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                            {book.availableQuantity}
                          </span>
                          <span className="text-gray-400">/</span>
                          <span className="text-sm text-gray-500">
                            {book.totalQuantity}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2 pt-3">
                        <motion.div
                          className="flex-1"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewBook(book)}
                            className="w-full border-blue-200 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 dark:border-blue-800 dark:hover:bg-blue-950 dark:hover:text-blue-300"
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            View
                          </Button>
                        </motion.div>

                        <motion.div
                          className="flex-1"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditBook(book)}
                            className="w-full border-purple-200 hover:bg-purple-50 hover:text-purple-700 hover:border-purple-300 dark:border-purple-800 dark:hover:bg-purple-950 dark:hover:text-purple-300"
                          >
                            <Edit className="h-3 w-3 mr-1" />
                            Edit
                          </Button>
                        </motion.div>

                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteBook(book.id)}
                            className="border-red-200 hover:bg-red-50 hover:text-red-700 hover:border-red-300 dark:border-red-800 dark:hover:bg-red-950 dark:hover:text-red-300"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </motion.div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Add Book Modal */}
        <AnimatePresence>
          {showAddModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
              onClick={closeModals}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200">
                      Add New Book
                    </h2>
                    <button
                      onClick={closeModals}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  {error && (
                    <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
                      {error}
                    </div>
                  )}

                  <form onSubmit={handleSubmitAdd} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="isbn">ISBN *</Label>
                        <Input
                          id="isbn"
                          value={formData.isbn}
                          onChange={(e) =>
                            setFormData({ ...formData, isbn: e.target.value })
                          }
                          required
                          placeholder="978-0-123456-78-9"
                        />
                      </div>
                      <div>
                        <Label htmlFor="category">Category *</Label>
                        <select
                          id="category"
                          value={formData.category}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              category: e.target.value,
                            })
                          }
                          required
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <option value="">Select a category</option>
                          {BOOK_CATEGORIES.map((category) => (
                            <option key={category} value={category}>
                              {category}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="title">Title *</Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) =>
                          setFormData({ ...formData, title: e.target.value })
                        }
                        required
                        placeholder="Book title"
                      />
                    </div>

                    <div>
                      <Label htmlFor="author">Author *</Label>
                      <Input
                        id="author"
                        value={formData.author}
                        onChange={(e) =>
                          setFormData({ ...formData, author: e.target.value })
                        }
                        required
                        placeholder="Author name"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="publisher">Publisher *</Label>
                        <Input
                          id="publisher"
                          value={formData.publisher}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              publisher: e.target.value,
                            })
                          }
                          required
                          placeholder="Publisher name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="publishedYear">Published Year *</Label>
                        <Input
                          id="publishedYear"
                          type="number"
                          value={formData.publicationYear}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              publicationYear: parseInt(e.target.value),
                            })
                          }
                          required
                          min="1000"
                          max={new Date().getFullYear()}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="totalCopies">Total Copies *</Label>
                        <Input
                          id="totalCopies"
                          type="number"
                          value={formData.totalQuantity}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              totalQuantity: parseInt(e.target.value),
                            })
                          }
                          required
                          min="1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="availableCopies">
                          Available Copies *
                        </Label>
                        <Input
                          id="availableCopies"
                          type="number"
                          value={formData.availableQuantity}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              availableQuantity: parseInt(e.target.value),
                            })
                          }
                          required
                          min="0"
                          max={formData.totalQuantity}
                        />
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={closeModals}
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Adding...
                          </>
                        ) : (
                          "Add Book"
                        )}
                      </Button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Edit Book Modal */}
        <AnimatePresence>
          {showEditModal && selectedBook && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
              onClick={closeModals}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200">
                      Edit Book
                    </h2>
                    <button
                      onClick={closeModals}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  {error && (
                    <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
                      {error}
                    </div>
                  )}

                  <form onSubmit={handleSubmitEdit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="edit-isbn">ISBN *</Label>
                        <Input
                          id="edit-isbn"
                          value={formData.isbn}
                          onChange={(e) =>
                            setFormData({ ...formData, isbn: e.target.value })
                          }
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit-category">Category *</Label>
                        <select
                          id="edit-category"
                          value={formData.category}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              category: e.target.value,
                            })
                          }
                          required
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <option value="">Select a category</option>
                          {BOOK_CATEGORIES.map((category) => (
                            <option key={category} value={category}>
                              {category}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="edit-title">Title *</Label>
                      <Input
                        id="edit-title"
                        value={formData.title}
                        onChange={(e) =>
                          setFormData({ ...formData, title: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="edit-author">Author *</Label>
                      <Input
                        id="edit-author"
                        value={formData.author}
                        onChange={(e) =>
                          setFormData({ ...formData, author: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="edit-publisher">Publisher *</Label>
                        <Input
                          id="edit-publisher"
                          value={formData.publisher}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              publisher: e.target.value,
                            })
                          }
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit-publishedYear">
                          Published Year *
                        </Label>
                        <Input
                          id="edit-publishedYear"
                          type="number"
                          value={formData.publicationYear}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              publicationYear: parseInt(e.target.value),
                            })
                          }
                          required
                          min="1000"
                          max={new Date().getFullYear()}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="edit-totalCopies">Total Copies *</Label>
                        <Input
                          id="edit-totalCopies"
                          type="number"
                          value={formData.totalQuantity}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              totalQuantity: parseInt(e.target.value),
                            })
                          }
                          required
                          min="1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit-availableCopies">
                          Available Copies *
                        </Label>
                        <Input
                          id="edit-availableCopies"
                          type="number"
                          value={formData.availableQuantity}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              availableQuantity: parseInt(e.target.value),
                            })
                          }
                          required
                          min="0"
                          max={formData.totalQuantity}
                        />
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={closeModals}
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Updating...
                          </>
                        ) : (
                          "Update Book"
                        )}
                      </Button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* View Book Modal */}
        <AnimatePresence>
          {showViewModal && selectedBook && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
              onClick={closeModals}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200">
                      Book Details
                    </h2>
                    <button
                      onClick={closeModals}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          selectedBook.availableQuantity > 0
                            ? "default"
                            : "destructive"
                        }
                      >
                        {selectedBook.availableQuantity > 0 ? (
                          <>
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Available
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3 w-3 mr-1" />
                            Out of Stock
                          </>
                        )}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-gray-500 dark:text-gray-400">
                          ISBN
                        </Label>
                        <p className="font-medium">{selectedBook.isbn}</p>
                      </div>
                      <div>
                        <Label className="text-gray-500 dark:text-gray-400">
                          Category
                        </Label>
                        <p className="font-medium">
                          {selectedBook.category || "N/A"}
                        </p>
                      </div>
                    </div>

                    <div>
                      <Label className="text-gray-500 dark:text-gray-400">
                        Title
                      </Label>
                      <p className="font-medium text-lg">
                        {selectedBook.title}
                      </p>
                    </div>

                    <div>
                      <Label className="text-gray-500 dark:text-gray-400">
                        Author
                      </Label>
                      <p className="font-medium">{selectedBook.author}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-gray-500 dark:text-gray-400">
                          Publisher
                        </Label>
                        <p className="font-medium">
                          {selectedBook.publisher || "N/A"}
                        </p>
                      </div>
                      <div>
                        <Label className="text-gray-500 dark:text-gray-400">
                          Published Year
                        </Label>
                        <p className="font-medium">
                          {selectedBook.publicationYear || "N/A"}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-gray-500 dark:text-gray-400">
                          Total Copies
                        </Label>
                        <p className="font-medium">
                          {selectedBook.totalQuantity}
                        </p>
                      </div>
                      <div>
                        <Label className="text-gray-500 dark:text-gray-400">
                          Available Copies
                        </Label>
                        <p className="font-medium text-green-600 dark:text-green-400">
                          {selectedBook.availableQuantity}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button
                        variant="outline"
                        onClick={() => {
                          closeModals();
                          handleEditBook(selectedBook);
                        }}
                        className="flex-1"
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        onClick={closeModals}
                        className="flex-1"
                      >
                        Close
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
