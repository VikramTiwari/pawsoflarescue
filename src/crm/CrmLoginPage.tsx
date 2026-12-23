import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, ArrowLeft } from 'lucide-react';
import { useCrm } from './store';

export function CrmLoginPage() {
  const { login } = useCrm();
  const [email, setEmail] = useState('staff@pawsoflarescue.org');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const result = await login(password, email);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error ?? 'Invalid staff credentials.');
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f4ee] flex flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-[420px] bg-white rounded-[16px] shadow-md border border-[#5a2d54]/10 p-8">
        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-[#5a2d54] text-white mx-auto mb-4">
          <Lock className="w-5 h-5" />
        </div>
        <h1 className="font-display font-bold text-[24px] text-[#5a2d54] text-center">
          Paws of L.A. Staff CRM
        </h1>
        <p className="text-[14px] text-[#5a5a5a] text-center mt-1.5 mb-6">
          Sign in to manage rescue dogs, applications, donors, and tasks.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="crm-login-email"
              className="block text-[13px] font-display font-semibold text-[#1a1a1a] mb-1"
            >
              Staff Email
            </label>
            <input
              id="crm-login-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border border-[#d6cfc7] rounded-[8px] px-3.5 py-2.5 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]/40 focus:border-[#5a2d54]"
            />
          </div>

          <div>
            <label
              htmlFor="crm-login-password"
              className="block text-[13px] font-display font-semibold text-[#1a1a1a] mb-1"
            >
              Password
            </label>
            <input
              id="crm-login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter staff password"
              className="w-full border border-[#d6cfc7] rounded-[8px] px-3.5 py-2.5 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]/40 focus:border-[#5a2d54]"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="text-[13px] text-red-700 bg-red-50 border border-red-200 rounded-[8px] px-3 py-2"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#5a2d54] hover:bg-[#492344] disabled:opacity-60 text-white font-display font-semibold text-[14px] py-2.5 rounded-[8px] transition-colors cursor-pointer"
          >
            {submitting ? 'Signing in...' : 'Sign In to CRM'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#ece6df] text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[13px] font-display font-medium text-[#5a2d54] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
