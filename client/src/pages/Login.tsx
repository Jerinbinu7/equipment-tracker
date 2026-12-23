import { useState } from 'react';
import { Anchor, Loader2 } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (token: string) => void;
}

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export function Login({ onLoginSuccess }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || 'Invalid credentials');
      }
      localStorage.setItem('eyerov_token', json.token);
      onLoginSuccess(json.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA] p-4">
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 w-full max-w-md overflow-hidden">
        <div className="bg-[#14243A] px-6 py-8 text-center text-white">
          <div className="w-12 h-12 rounded-xl bg-[#16A36A] flex items-center justify-center mx-auto mb-3">
            <Anchor className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">EyeROV Equipment Tracker</h1>
          <p className="text-sm text-slate-300 mt-1">Sign in to manage robotics inventory</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-[#1F2937] mb-1">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="operator@eyerov.com"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#16A36A]"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-[#1F2937] mb-1">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#16A36A]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#16A36A] hover:bg-[#128858] text-white font-medium py-2.5 rounded-lg shadow-sm disabled:opacity-60 transition-colors"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}
