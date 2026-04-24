import React, { useState } from 'react';
import api from '../api';

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function isOverdue(expectedDate, status) {
  if (status !== 'borrowed') return false;
  return new Date(expectedDate) < new Date();
}

export default function TransactionCard({ transaction, onReturn }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const overdue = isOverdue(transaction.expectedReturnDate, transaction.status);

  const handleReturn = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/api/payment/refund', { transactionId: transaction._id });
      setResult(res.data);
      onReturn(transaction._id);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to return book. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`card p-5 space-y-4 animate-slide-up ${overdue ? 'border-red-200 bg-red-50/30' : ''}`}>
      {/* Status */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-mono text-ink-400 uppercase tracking-wider mb-1">Book ID</p>
          <p className="font-display font-semibold text-ink-900 text-base truncate">{transaction.bookId}</p>
        </div>
        <StatusBadge status={transaction.status} overdue={overdue} />
      </div>

      {/* Dates */}
      <div className="grid grid-cols-2 gap-3">
        <DateField label="Borrowed On" value={formatDate(transaction.borrowDate)} />
        <DateField label="Expected Return" value={formatDate(transaction.expectedReturnDate)} highlight={overdue ? 'overdue' : null} />
        {transaction.actualReturnDate && (
          <DateField label="Returned On" value={formatDate(transaction.actualReturnDate)} highlight="success" />
        )}
      </div>

      {/* Financials */}
      <div className="flex gap-3 flex-wrap">
        {transaction.amountPaid > 0 && (
          <div className="flex-1 min-w-[100px] bg-cream-50 border border-cream-200 rounded-lg px-3 py-2">
            <p className="text-xs text-ink-400 font-body">Paid</p>
            <p className="font-mono font-semibold text-ink-900">₹{transaction.amountPaid}</p>
          </div>
        )}
        {transaction.refundAmount !== null && transaction.refundAmount !== undefined && (
          <div className={`flex-1 min-w-[100px] rounded-lg px-3 py-2 border ${
            transaction.refundAmount > 0 ? 'bg-green-50 border-green-200' : 'bg-orange-50 border-orange-200'
          }`}>
            <p className="text-xs text-ink-400 font-body">{transaction.refundAmount >= 0 ? 'Refund' : 'Extra Charge'}</p>
            <p className={`font-mono font-semibold ${transaction.refundAmount >= 0 ? 'text-green-700' : 'text-orange-700'}`}>
              ₹{Math.abs(transaction.refundAmount)}
            </p>
          </div>
        )}
      </div>

      {/* Return result */}
      {result && (
        <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3 text-sm font-body text-green-800">
          ✓ Book returned!
          {result.refundAmount > 0 && <> Refund of <strong>₹{result.refundAmount}</strong> initiated to your account.</>}
          {result.refundAmount < 0 && <> Extra charge of <strong>₹{Math.abs(result.refundAmount)}</strong> applies.</>}
          {result.refundAmount === 0 && <> No refund (exact return date).</>}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm font-body text-red-700">{error}</div>
      )}

      {transaction.status === 'borrowed' && !result && (
        <button onClick={handleReturn} disabled={loading} className="btn-danger w-full flex items-center justify-center gap-2 text-sm">
          {loading ? (
            <>
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Processing…
            </>
          ) : 'Return Book'}
        </button>
      )}
    </div>
  );
}

function DateField({ label, value, highlight }) {
  const colorMap = { overdue: 'text-red-600 font-semibold', success: 'text-green-700' };
  return (
    <div>
      <p className="text-xs text-ink-400 font-body uppercase tracking-wider mb-0.5">{label}</p>
      <p className={`text-sm font-body font-medium ${highlight ? colorMap[highlight] : 'text-ink-800'}`}>{value}</p>
    </div>
  );
}

function StatusBadge({ status, overdue }) {
  if (overdue) return <span className="badge bg-red-100 text-red-700 border border-red-200">● Overdue</span>;
  const map = { borrowed: 'badge-status', returned: 'badge bg-green-50 text-green-700 border border-green-200' };
  const labels = { borrowed: '● Borrowed', returned: '✓ Returned' };
  return <span className={map[status] || 'badge bg-cream-100 text-ink-600 border border-cream-300'}>{labels[status] || status}</span>;
}
