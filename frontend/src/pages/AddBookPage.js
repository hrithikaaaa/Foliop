import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { booksAPI } from '../api';

export default function AddBookPage() {
  const [form, setForm] = useState({ title: '', author: '', pricePerDay: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.author.trim() || !form.pricePerDay) {
      setError('All fields are required.');
      return;
    }
    if (Number(form.pricePerDay) <= 0) {
      setError('Price per day must be greater than 0.');
      return;
    }
    setLoading(true);
    try {
      await booksAPI.create({
        title: form.title.trim(),
        author: form.author.trim(),
        pricePerDay: Number(form.pricePerDay),
      });
      setSuccess(true);
      setTimeout(() => navigate('/books'), 1800);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add book. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="max-w-2xl mx-auto">
        {/* Back */}
        <button
          onClick={() => navigate('/books')}
          className="flex items-center gap-1.5 text-sm font-body text-ink-500 hover:text-ink-900 transition-colors mb-6 group"
        >
          <svg className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Browse
        </button>

        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-3xl font-semibold text-ink-900">List a Book</h1>
          <p className="mt-1.5 font-body text-ink-500">
            Share your book with the community and earn per day it's borrowed
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Form */}
          <div className="lg:col-span-3">
            <div className="card p-7">
              {success ? (
                <div className="text-center py-10 animate-fade-in">
                  <div className="w-16 h-16 bg-green-50 border-2 border-green-200 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-ink-900 mb-2">Book Listed!</h2>
                  <p className="font-body text-ink-500 text-sm">
                    Your book is now available for others to borrow.<br />
                    Redirecting to browse…
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium font-body text-ink-700 mb-1.5">
                      Book Title <span className="text-rust-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={form.title}
                      onChange={handleChange}
                      placeholder="e.g. The Midnight Library"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium font-body text-ink-700 mb-1.5">
                      Author <span className="text-rust-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="author"
                      value={form.author}
                      onChange={handleChange}
                      placeholder="e.g. Matt Haig"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium font-body text-ink-700 mb-1.5">
                      Price Per Day (₹) <span className="text-rust-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-500 font-mono font-semibold select-none">
                        ₹
                      </span>
                      <input
                        type="number"
                        name="pricePerDay"
                        value={form.pricePerDay}
                        onChange={handleChange}
                        placeholder="10"
                        min="1"
                        step="1"
                        className="input-field pl-8"
                        required
                      />
                    </div>
                    <p className="mt-1.5 text-xs text-ink-400 font-body">
                      Borrowers pay this amount for each day they keep the book
                    </p>
                  </div>

                  {error && (
                    <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 font-body">
                      <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                      {error}
                    </div>
                  )}

                  <div className="flex gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => navigate('/books')}
                      className="btn-secondary flex-1"
                      disabled={loading}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-primary flex-1 flex items-center justify-center gap-2"
                    >
                      {loading ? (
                        <>
                          <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                          Listing…
                        </>
                      ) : (
                        <>
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                          List Book
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Tips sidebar */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
              <h3 className="font-display font-semibold text-ink-900 mb-3">Tips for listing</h3>
              <ul className="space-y-2.5">
                {[
                  { icon: '✍️', text: 'Use the exact title as printed on the cover' },
                  { icon: '💡', text: 'Popular books at fair prices get borrowed faster' },
                  { icon: '📦', text: 'Make sure the book is in good condition before listing' },
                  { icon: '🔄', text: 'You can list multiple copies of the same book' },
                ].map(({ icon, text }) => (
                  <li key={text} className="flex items-start gap-2.5 text-sm font-body text-ink-600">
                    <span className="text-base leading-none mt-0.5">{icon}</span>
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-cream-100 border border-cream-200 rounded-2xl p-5">
              <h3 className="font-display font-semibold text-ink-900 mb-2">Pricing guide</h3>
              <div className="space-y-1.5">
                {[
                  { label: 'Paperback', range: '₹5 – ₹15/day' },
                  { label: 'Hardcover', range: '₹15 – ₹30/day' },
                  { label: 'Rare / Collector', range: '₹30 – ₹100/day' },
                ].map(({ label, range }) => (
                  <div key={label} className="flex justify-between text-sm font-body">
                    <span className="text-ink-500">{label}</span>
                    <span className="font-mono font-medium text-ink-800">{range}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
