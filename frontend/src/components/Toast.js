import React, { useEffect } from 'react';

export default function Toast({ message, type = 'success', onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [onClose]);

  const styles = {
    success: 'bg-green-50 border-green-300 text-green-800',
    error: 'bg-red-50 border-red-300 text-red-800',
    info: 'bg-blue-50 border-blue-300 text-blue-800',
  };

  const icons = {
    success: '✓',
    error: '✕',
    info: 'ℹ',
  };

  return (
    <div className={`fixed bottom-6 right-6 z-[100] max-w-sm animate-slide-up`}>
      <div className={`flex items-start gap-3 border rounded-xl px-4 py-3 shadow-lg font-body text-sm ${styles[type]}`}>
        <span className="font-bold text-base leading-none mt-0.5">{icons[type]}</span>
        <p className="flex-1 leading-snug">{message}</p>
        <button onClick={onClose} className="ml-2 opacity-60 hover:opacity-100 transition-opacity text-base leading-none">
          ×
        </button>
      </div>
    </div>
  );
}
