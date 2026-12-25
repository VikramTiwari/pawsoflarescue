import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Heart, Lock, UserPlus } from 'lucide-react';
import { useCrm } from '../crm/store';
import { formatUsPhone } from '../data/usLocations';
import { isStaffRole } from './types';

export function LoginPage({
  defaultEmail = '',
  heading = 'Paws of L.A. Account Login',
  subtitle = 'Sign in as a volunteer, foster parent, pet parent, coordinator, or admin.',
  stayInPlace = false,
}: {
  defaultEmail?: string;
  heading?: string;
  subtitle?: string;
  stayInPlace?: boolean;
}) {
  const { login, register } = useCrm();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Los Angeles, CA');
  const [role, setRole] = useState<'pet_parent' | 'volunteer'>('pet_parent');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const nextUrl = params.get('next');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    if (mode === 'login') {
      const result = await login(password, email);
      setSubmitting(false);
      if (!result.ok) {
        setError(result.error ?? 'Invalid email or password.');
        return;
      }
      if (!stayInPlace) {
        if (nextUrl && nextUrl.startsWith('/')) {
          navigate(nextUrl);
        } else {
          navigate(isStaffRole(result.user?.role) ? '/crm' : '/portal');
        }
      }
    } else {
      const result = await register({ name, email, password, role, phone, city });
      setSubmitting(false);
      if (!result.ok) {
        setError(result.error ?? 'Could not create account.');
        return;
      }
      if (!stayInPlace) {
        navigate(nextUrl && nextUrl.startsWith('/') ? nextUrl : '/portal');
      }
    }
  }

  return (
    <div className="min-h-screen bg-[#f8f4ee] flex flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-[460px] bg-white rounded-[16px] shadow-md border border-[#5a2d54]/10 p-8">
        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-[#5a2d54] text-white mx-auto mb-4">
          {mode === 'login' ? <Lock className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
        </div>
        <h1 className="font-display font-bold text-[24px] text-[#5a2d54] text-center">
          {heading}
        </h1>
        <p className="text-[14px] text-[#555555] text-center mt-1.5 mb-5">{subtitle}</p>

        <div className="grid grid-cols-2 gap-1 p-1 bg-[#f3edf2] rounded-[10px] mb-5">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-2 text-[13px] font-display font-semibold rounded-[8px] cursor-pointer transition-colors ${
              mode === 'login' ? 'bg-[#5a2d54] text-white' : 'text-[#5a2d54]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`py-2 text-[13px] font-display font-semibold rounded-[8px] cursor-pointer transition-colors ${
              mode === 'register' ? 'bg-[#5a2d54] text-white' : 'text-[#5a2d54]'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <>
              <div>
                <label
                  htmlFor="acct-name"
                  className="block text-[13px] font-display font-semibold text-[#1a1a1a] mb-1"
                >
                  Full Name
                </label>
                <input
                  id="acct-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Your full name"
                  className="w-full border border-[#d6cfc7] rounded-[8px] px-3.5 py-2.5 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]/40 focus:border-[#5a2d54]"
                />
              </div>
              <div>
                <label
                  htmlFor="acct-role"
                  className="block text-[13px] font-display font-semibold text-[#1a1a1a] mb-1"
                >
                  I am joining as a
                </label>
                <select
                  id="acct-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'pet_parent' | 'volunteer')}
                  className="w-full border border-[#d6cfc7] rounded-[8px] px-3.5 py-2.5 text-[14px] bg-white focus:outline-none focus:ring-2 focus:ring-[#5a2d54]/40"
                >
                  <option value="pet_parent">Pet Parent / Adopter / Donor</option>
                  <option value="volunteer">Volunteer</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label
              htmlFor="crm-login-email"
              className="block text-[13px] font-display font-semibold text-[#1a1a1a] mb-1"
            >
              Email
            </label>
            <input
              id="crm-login-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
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
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={mode === 'register' ? 8 : undefined}
              placeholder={mode === 'register' ? 'At least 8 characters' : 'Enter password'}
              className="w-full border border-[#d6cfc7] rounded-[8px] px-3.5 py-2.5 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#5a2d54]/40 focus:border-[#5a2d54]"
            />
          </div>

          {mode === 'register' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="acct-phone"
                  className="block text-[12px] font-display font-semibold text-[#1a1a1a] mb-1"
                >
                  Phone (optional)
                </label>
                <input
                  id="acct-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(formatUsPhone(e.target.value))}
                  placeholder="(310) 555-0199"
                  className="w-full border border-[#d6cfc7] rounded-[8px] px-3 py-2 text-[14px]"
                />
              </div>
              <div>
                <label
                  htmlFor="acct-city"
                  className="block text-[12px] font-display font-semibold text-[#1a1a1a] mb-1"
                >
                  City
                </label>
                <input
                  id="acct-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full border border-[#d6cfc7] rounded-[8px] px-3 py-2 text-[14px]"
                />
              </div>
            </div>
          )}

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
            {submitting
              ? mode === 'login'
                ? 'Signing in...'
                : 'Creating account...'
              : mode === 'login'
              ? stayInPlace
                ? 'Sign In to CRM'
                : 'Sign In'
              : 'Create My Account'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-[#ece6df] flex flex-wrap items-center justify-between gap-2 text-[13px]">
          <Link
            to="/workflows"
            className="inline-flex items-center gap-1.5 font-display font-medium text-[#5a2d54] hover:underline"
          >
            <Heart className="w-3.5 h-3.5" />
            Browse Process Guides
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-display font-medium text-[#5a2d54] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
