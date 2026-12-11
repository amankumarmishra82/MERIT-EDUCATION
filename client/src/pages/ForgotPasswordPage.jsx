import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { usePageMeta } from '../hooks/usePageMeta';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  usePageMeta({
    title: 'Forgot Password',
    description: 'Reset your MERIT EDUCATION account password.',
    canonicalPath: '/forgot-password',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await api.post('/auth/forgot-password', { email: email.trim() });
      setResult(res);
    } catch (err) {
      setError(err.message || 'Unable to process request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#102D59] text-[#FFD600]">
            <KeyRound className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-heading text-2xl font-extrabold text-[#102D59]">
            Forgot Password
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Enter your registered email address to receive a password reset link.
          </p>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {result ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{result.message}</span>
            </div>
            {result.devResetLink && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <p className="font-bold">Development SMTP Preview:</p>
                <Link
                  to={result.devResetLink}
                  className="mt-1 inline-block break-all font-semibold text-[#1D4ED8] underline"
                >
                  Open Password Reset Link
                </Link>
              </div>
            )}
            <Link
              to="/login"
              className="block w-full rounded-xl bg-[#102D59] py-2.5 text-center text-sm font-bold text-white"
            >
              Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#102D59]">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#1D4ED8] focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#102D59] py-3 text-sm font-bold text-white hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              {submitting ? 'Sending...' : 'Send Reset Link'}
            </button>

            <p className="text-center text-sm text-[#64748B]">
              Remembered it?{' '}
              <Link to="/login" className="font-bold text-[#1D4ED8] hover:underline">
                Back to Login
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
