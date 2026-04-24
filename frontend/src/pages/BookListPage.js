import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { booksAPI } from '../api';
import BookCard from '../components/BookCard';
import BorrowModal from '../components/BorrowModal';
import Toast from '../components/Toast';
import { BookCardSkeleton } from '../components/Skeletons';

export default function BookListPage() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedBook, setSelectedBook] = useState(null);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | available | rented

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await booksAPI.getAll();
      setBooks(res.data);
    } catch (err) {
      setError('Could not load books. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  const handleBorrowSuccess = (message) => {
    setSelectedBook(null);
    setToast({ message, type: 'success' });
    fetchBooks(); // refresh availability
  };

  const filteredBooks = books.filter((b) => {
    const matchesSearch =
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase());
    const matchesFilter =
      filter === 'all' ||
      (filter === 'available' && b.isAvailable) ||
      (filter === 'rented' && !b.isAvailable);
    return matchesSearch && matchesFilter;
  });

  const availableCount = books.filter((b) => b.isAvailable).length;

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink-900">Browse Books</h1>
          <p className="mt-1 font-body text-ink-500">
            {loading ? 'Loading…' : `${availableCount} of ${books.length} books available to borrow`}
          </p>
        </div>
        <Link to="/books/add" className="btn-primary flex items-center gap-2 self-start sm:self-auto">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          List a Book
        </Link>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by title or author…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
        <div className="flex gap-1 bg-cream-100 border border-cream-200 rounded-lg p-1">
          {[
            { key: 'all', label: 'All' },
            { key: 'available', label: 'Available' },
            { key: 'rented', label: 'Rented' },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium font-body transition-all ${
                filter === key ? 'bg-white shadow-sm text-ink-900' : 'text-ink-500 hover:text-ink-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex items-center justify-between">
          <p className="text-sm text-red-700 font-body">{error}</p>
          <button onClick={fetchBooks} className="text-sm text-red-700 font-semibold hover:underline">Retry</button>
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => <BookCardSkeleton key={i} />)}
        </div>
      ) : filteredBooks.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredBooks.map((book) => (
            <BookCard key={book._id} book={book} onBorrow={setSelectedBook} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">📭</div>
          <h3 className="font-display text-xl font-semibold text-ink-700 mb-2">No books found</h3>
          <p className="font-body text-ink-400 text-sm">
            {search ? `No results for "${search}"` : 'Be the first to list a book!'}
          </p>
          {!search && (
            <Link to="/books/add" className="btn-primary inline-flex mt-4">
              List Your First Book
            </Link>
          )}
        </div>
      )}

      {/* Borrow Modal */}
      {selectedBook && (
        <BorrowModal
          book={selectedBook}
          onClose={() => setSelectedBook(null)}
          onSuccess={handleBorrowSuccess}
        />
      )}

      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
