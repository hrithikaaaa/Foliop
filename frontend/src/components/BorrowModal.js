import React, { useState, useEffect } from 'react';
import api from '../api';

function getTodayStr() {
  return new Date().toISOString().split('T')[0];
}
function getMinReturnDate() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}
function calcDays(from, to) {
  const a = new Date(from);
  const b = new Date(to);
  const diff = Math.ceil((b - a) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
}

// Load Razorpay script dynamically
function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (document.getElementById('razorpay-script')) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.id = 'razorpay-script';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function BorrowModal({ book, onClose, onSuccess }) {
  const [returnDate, setReturnDate] = useState(getMinReturnDate());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const today = getTodayStr();
  const days = calcDays(today, returnDate);
  const estimatedCost = days * book.pricePerDay;

  useEffect(() => {
    const handler = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handlePayment = async () => {
    if (!returnDate || days < 1) {
      setError('Please select a valid return date (at least 1 day from today).');
      return;
    }
    setError('');
    setLoading(true);

    try {
      // Step 1: Load Razorpay SDK
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setError('Failed to load payment gateway. Check your internet connection.');
        setLoading(false);
        return;
      }

      // Step 2: Create Razorpay order from backend
      const orderRes = await api.post('/api/payment/create-order', {
        bookId: book._id,
        expectedReturnDate: returnDate,
      });

      const { orderId, amount, keyId, bookTitle, days: numDays } = orderRes.data;

      // Step 3: Open Razorpay checkout
      const options = {
        key: keyId,
        amount: amount * 100,
        currency: 'INR',
        name: 'Folio Book Rental',
        description: `Borrow "${bookTitle}" for ${numDays} day${numDays > 1 ? 's' : ''}`,
        order_id: orderId,
        handler: async function (response) {
          // Step 4: Verify payment and create transaction
          try {
            await api.post('/api/payment/verify-and-borrow', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              bookId: book._id,
              expectedReturnDate: returnDate,
              amountPaid: amount,
            });
            onSuccess(`"${bookTitle}" borrowed! ₹${amount} paid. Happy reading! 📚`);
          } catch (err) {
            setError('Payment done but booking failed. Contact support.');
          }
        },
        prefill: {
          name: '',
          email: '',
        },
        theme: {
          color: '#1A1209',
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            setError('Payment cancelled. Try again to complete borrowing.');
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response) => {
        setError(`Payment failed: ${response.error.description}`);
        setLoading(false);
      });
      rzp.open();
      setLoading(false);

    } catch (err) {
      setError(err.response?.data?.message || 'Failed to initiate payment. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop">
      <div className="absolute inset-0 bg-ink-900/50 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md modal-panel">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-cream-200">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-display font-semibold text-xl text-ink-900">Borrow Book</h2>
              <p className="text-sm text-ink-500 font-body mt-0.5">Select return date & pay securely</p>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-lg text-ink-400 hover:bg-cream-100 hover:text-ink-700 transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Book info */}
        <div className="px-6 py-4 bg-cream-50 border-b border-cream-200">
          <p className="font-display font-semibold text-ink-900">{book.title}</p>
          <p className="text-sm text-ink-500 font-body">by {book.author}</p>
          <div className="mt-2 inline-flex items-center gap-1.5 bg-white border border-cream-300 rounded-lg px-3 py-1.5">
            <span className="text-xs text-ink-500 font-body">Rate:</span>
            <span className="font-mono font-semibold text-ink-900">₹{book.pricePerDay}/day</span>
          </div>
        </div>

        {/* Form */}
        <div className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-medium font-body text-ink-700 mb-1.5">Return Date</label>
            <input
              type="date"
              min={getMinReturnDate()}
              value={returnDate}
              onChange={(e) => { setReturnDate(e.target.value); setError(''); }}
              className="input-field"
            />
            <p className="mt-1 text-xs text-ink-400 font-body">Must be at least 1 day from today</p>
          </div>

          {/* Cost breakdown */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between text-sm font-body">
              <span className="text-ink-600">Duration</span>
              <span className="font-medium text-ink-800">{days} day{days !== 1 ? 's' : ''}</span>
            </div>
            <div className="flex items-center justify-between text-sm font-body">
              <span className="text-ink-600">Rate</span>
              <span className="font-medium text-ink-800">₹{book.pricePerDay}/day</span>
            </div>
            <div className="border-t border-amber-200 pt-2 flex items-center justify-between">
              <span className="text-ink-700 font-body font-medium">Total to Pay Now</span>
              <span className="font-mono font-bold text-xl text-amber-700">₹{estimatedCost}</span>
            </div>
            <p className="text-xs text-ink-400 font-body">
              Early return = refund for unused days. Late return = extra charge.
            </p>
          </div>

          {/* Razorpay badge */}
          <div className="flex items-center justify-center gap-2 text-xs text-ink-400 font-body">
            <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
            </svg>
            Secured by Razorpay · UPI, Cards, NetBanking accepted
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 font-body">
              <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="px-6 pb-6 flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1" disabled={loading}>Cancel</button>
          <button
            onClick={handlePayment}
            disabled={loading || days < 1}
            className="btn-primary flex-1 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Loading…
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                Pay ₹{estimatedCost}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
