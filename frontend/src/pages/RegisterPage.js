import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../api';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const validate = () => {
    if (!form.name.trim()) return 'Name is required.';
    if (!form.email) return 'Email is required.';
    if (form.password.length < 6) return 'Password must be at least 6 characters.';
    if (form.password !== form.confirmPassword) return 'Passwords do not match.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) { setError(validationError); return; }

    setLoading(true);
    setError('');
    try {
      const res = await authAPI.register({
        name: form.name,
        email: form.email,
        password: form.password,
      });
      const { token, user } = res.data;
      login(user, token);
      navigate('/books');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left — decorative */}
      <div className="hidden lg:flex lg:w-1/2 bg-amber-50 border-r border-amber-200 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute bottom-0 right-0 w-72 h-72 bg-amber-200 rounded-full opacity-30 translate-x-1/3 translate-y-1/3" />
        <div className="absolute top-24 right-12 w-32 h-32 bg-amber-300 rounded-full opacity-20" />
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-ink-900 rounded-xl flex items-center justify-center">
              <span className="text-amber-400 font-display font-bold text-lg">F</span>
            </div>
            <span className="font-display font-bold text-2xl text-ink-900">Folio</span>
          </div>
        </div>
        <div className="space-y-4 max-w-sm">
          <h2 className="font-display text-4xl font-semibold text-ink-900 leading-tight">
            Every book deserves<br />a second reader.
          </h2>
          <p className="font-body text-ink-500 text-base leading-relaxed">
            List your books, borrow from neighbors, and build a community around shared stories.
          </p>
          <div className="flex gap-4 pt-2">
            {[
              { icon: '📚', label: 'List books' },
              { icon: '🤝', label: 'Lend & borrow' },
              { icon: '💰', label: 'Earn per day' },
            ].map(({ icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-1">
                <div className="w-10 h-10 bg-white border border-amber-200 rounded-xl flex items-center justify-center text-lg shadow-sm">{icon}</div>
                <span className="text-xs font-body text-ink-500">{label}</span>
              </div>
            ))}
          </div>
        </div>
        <div />
      </div>

      {/* Right — form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8 animate-fade-in">
          <div>
            <div className="lg:hidden flex items-center gap-2 mb-8">
              <div className="w-8 h-8 bg-ink-900 rounded-lg flex items-center justify-center">
                <span className="text-amber-400 font-bold text-sm">F</span>
              </div>
              <span className="font-display font-bold text-xl text-ink-900">Folio</span>
            </div>
            <h1 className="font-display text-3xl font-semibold text-ink-900">Create account</h1>
            <p className="mt-2 font-body text-ink-500">Join the community of readers</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium font-body text-ink-700 mb-1.5">Full Name</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Jane Austen"
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium font-body text-ink-700 mb-1.5">Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium font-body text-ink-700 mb-1.5">Password</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Min. 6 characters"
                autoComplete="new-password"
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium font-body text-ink-700 mb-1.5">Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Repeat password"
                autoComplete="new-password"
                className="input-field"
                required
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 font-body">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2">
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Creating account…
                </>
              ) : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm font-body text-ink-500">
            Already have an account?{' '}
            <Link to="/login" className="text-ink-900 font-semibold hover:text-amber-600 transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
