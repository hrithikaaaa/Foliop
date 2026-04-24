import React from 'react';

// Deterministic spine color from title
const SPINE_COLORS = [
  'bg-amber-100 border-amber-300',
  'bg-blue-100 border-blue-300',
  'bg-green-100 border-green-300',
  'bg-purple-100 border-purple-300',
  'bg-rose-100 border-rose-300',
  'bg-teal-100 border-teal-300',
];
function getColor(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  return SPINE_COLORS[Math.abs(hash) % SPINE_COLORS.length];
}

// Book cover illustration using initials
function BookCover({ title, author }) {
  const colorClass = getColor(title);
  const initials = title
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  return (
    <div className={`w-14 h-20 rounded-sm border-2 ${colorClass} flex flex-col items-center justify-center flex-shrink-0 shadow-sm`}>
      <span className="font-display font-bold text-lg text-ink-800 leading-none">{initials}</span>
    </div>
  );
}

export default function BookCard({ book, onBorrow }) {
  return (
    <div className="card p-5 flex flex-col gap-4 animate-slide-up">
      <div className="flex items-start gap-4">
        <BookCover title={book.title} author={book.author} />
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-semibold text-ink-900 text-lg leading-tight line-clamp-2">
            {book.title}
          </h3>
          <p className="text-ink-500 text-sm font-body mt-1 truncate">by {book.author}</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs text-ink-500 font-body uppercase tracking-wider">Per day</span>
          <div className="font-mono font-semibold text-ink-900 text-lg">
            ₹{book.pricePerDay}
          </div>
        </div>
        {book.isAvailable
          ? <span className="badge-available">● Available</span>
          : <span className="badge-unavailable">● Rented</span>
        }
      </div>

      <button
        onClick={() => onBorrow(book)}
        disabled={!book.isAvailable}
        className={`w-full py-2.5 rounded-lg text-sm font-medium font-body transition-all duration-150 ${
          book.isAvailable
            ? 'bg-ink-900 text-cream-50 hover:bg-amber-600 active:scale-95'
            : 'bg-cream-200 text-ink-400 cursor-not-allowed'
        }`}
      >
        {book.isAvailable ? 'Borrow this Book' : 'Unavailable'}
      </button>
    </div>
  );
}
