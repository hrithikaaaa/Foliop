import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError('Please fill in all fields.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await authAPI.login(form);
      const { token, user } = res.data;
      login(user, token);
      navigate('/books');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left — decorative */}
      <div className="hidden lg:flex lg:w-1/2 bg-ink-900 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 40px, rgba(255,255,255,0.1) 40px, rgba(255,255,255,0.1) 41px),
              repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(255,255,255,0.1) 40px, rgba(255,255,255,0.1) 41px)`
          }}
        />
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-400 rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 text-ink-900" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 2h12a2 2 0 012 2v16a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2zm0 2v16h12V4H6zm2 3h8v2H8V7zm0 4h8v2H8v-2zm0 4h5v2H8v-2z"/>
              </svg>
            </div>
            <span className="font-display font-bold text-2xl text-white">Folio</span>
          </div>
        </div>
        <div className="space-y-6">
          <blockquote className="font-display text-3xl font-medium text-white leading-snug">
            "A reader lives a thousand lives before he dies."
          </blockquote>
          <p className="text-amber-300 font-body text-base">— George R.R. Martin</p>
          <p className="text-ink-400 font-body text-sm max-w-xs">
            Peer-to-peer book lending. Share stories, discover new worlds.
          </p>
        </div>
        <div className="flex gap-2">
          {['bg-amber-400', 'bg-amber-300', 'bg-amber-200'].map((c, i) => (
            <div key={i} className={`${c} rounded-full`} style={{ width: 8+i*4, height: 8+i*4, opacity: 0.6-i*0.15 }} />
          ))}
        </div>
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
            <h1 className="font-display text-3xl font-semibold text-ink-900">Welcome back</h1>
            <p className="mt-2 font-body text-ink-500">Sign in to your reading account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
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
                placeholder="••••••••"
                autoComplete="current-password"
                className="input-field"
                required
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 font-body">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3">
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in…
                </>
              ) : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm font-body text-ink-500">
            New to Folio?{' '}
            <Link to="/register" className="text-ink-900 font-semibold hover:text-amber-600 transition-colors">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
