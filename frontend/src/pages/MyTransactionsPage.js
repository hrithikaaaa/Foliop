import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { transactionsAPI } from '../api';
import TransactionCard from '../components/TransactionCard';
import { TransactionCardSkeleton } from '../components/Skeletons';
import Toast from '../components/Toast';

export default function MyTransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [filter, setFilter] = useState('all');

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await transactionsAPI.getUserTransactions();
      // Sort: active (borrowed) first, then by borrow date desc
      const sorted = [...res.data].sort((a, b) => {
        if (a.status === 'borrowed' && b.status !== 'borrowed') return -1;
        if (a.status !== 'borrowed' && b.status === 'borrowed') return 1;
        return new Date(b.borrowDate) - new Date(a.borrowDate);
      });
      setTransactions(sorted);
    } catch (err) {
      setError('Could not load your rentals. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTransactions(); }, [fetchTransactions]);

  const handleReturn = (transactionId) => {
    setToast({ message: 'Book returned successfully!', type: 'success' });
    setTransactions(prev =>
      prev.map(t => t._id === transactionId ? { ...t, status: 'returned' } : t)
    );
  };

  const counts = {
    all: transactions.length,
    borrowed: transactions.filter(t => t.status === 'borrowed').length,
    returned: transactions.filter(t => t.status === 'returned').length,
  };

  const filtered = transactions.filter(t => {
    if (filter === 'all') return true;
    return t.status === filter;
  });

  const overdueCount = transactions.filter(t => {
    if (t.status !== 'borrowed') return false;
    return new Date(t.expectedReturnDate) < new Date();
  }).length;

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink-900">My Rentals</h1>
          <p className="mt-1 font-body text-ink-500">
            {loading ? 'Loading…' : `${counts.borrowed} active · ${counts.returned} returned · ${counts.all} total`}
          </p>
        </div>
        <Link to="/books" className="btn-secondary flex items-center gap-2 self-start sm:self-auto">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          Browse Books
        </Link>
      </div>

      {/* Overdue warning banner */}
      {!loading && overdueCount > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-5 py-4 mb-6 flex items-start gap-3 animate-fade-in">
          <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <div>
            <p className="text-sm font-semibold font-body text-red-800">
              {overdueCount} overdue rental{overdueCount > 1 ? 's' : ''}
            </p>
            <p className="text-xs text-red-600 font-body mt-0.5">
              Please return overdue books as soon as possible to avoid additional charges.
            </p>
          </div>
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-1 bg-cream-100 border border-cream-200 rounded-lg p-1 w-fit mb-6">
        {[
          { key: 'all', label: 'All', count: counts.all },
          { key: 'borrowed', label: 'Active', count: counts.borrowed },
          { key: 'returned', label: 'Returned', count: counts.returned },
        ].map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-md text-sm font-medium font-body transition-all ${
              filter === key ? 'bg-white shadow-sm text-ink-900' : 'text-ink-500 hover:text-ink-700'
            }`}
          >
            {label}
            {!loading && (
              <span className={`text-xs font-mono rounded-full px-1.5 py-0.5 leading-none ${
                filter === key ? 'bg-cream-200 text-ink-700' : 'bg-cream-200 text-ink-400'
              }`}>
                {count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 flex items-center justify-between">
          <p className="text-sm text-red-700 font-body">{error}</p>
          <button onClick={fetchTransactions} className="text-sm text-red-700 font-semibold hover:underline">
            Retry
          </button>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <TransactionCardSkeleton key={i} />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(t => (
            <TransactionCard key={t._id} transaction={t} onReturn={handleReturn} />
          ))}
        </div>
      ) : (
        <EmptyState filter={filter} />
      )}

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
}

function EmptyState({ filter }) {
  const config = {
    all: {
      emoji: '📖',
      title: "You haven't borrowed any books yet",
      sub: 'Browse the library to find your next great read.',
      showBrowse: true,
    },
    borrowed: {
      emoji: '✅',
      title: 'No active rentals',
      sub: 'All caught up! Browse for your next book.',
      showBrowse: true,
    },
    returned: {
      emoji: '📚',
      title: 'No returned books yet',
      sub: "Books you've returned will appear here.",
      showBrowse: false,
    },
  };
  const { emoji, title, sub, showBrowse } = config[filter] || config.all;

  return (
    <div className="text-center py-20 animate-fade-in">
      <div className="text-5xl mb-4">{emoji}</div>
      <h3 className="font-display text-xl font-semibold text-ink-700 mb-2">{title}</h3>
      <p className="font-body text-ink-400 text-sm max-w-xs mx-auto">{sub}</p>
      {showBrowse && (
        <Link to="/books" className="btn-primary inline-flex mt-5">
          Browse Books
        </Link>
      )}
    </div>
  );
}
