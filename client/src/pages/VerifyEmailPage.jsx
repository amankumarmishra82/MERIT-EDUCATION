import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { usePageMeta } from '../hooks/usePageMeta';

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [status, setStatus] = useState('verifying'); // verifying | success | error
  const [message, setMessage] = useState('Verifying your email address...');

  usePageMeta({
    title: 'Verify Email',
    description: 'Verify your MERIT EDUCATION student account email address.',
  });

  useEffect(() => {
    let active = true;
    async function verify() {
      if (!token) {
        setStatus('error');
        setMessage('Verification token is missing.');
        return;
      }
      try {
        const res = await api.post('/auth/verify-email', { token });
        if (active) {
          setStatus('success');
          setMessage(res.message || 'Email verified successfully!');
        }
      } catch (err) {
        if (active) {
          setStatus('error');
          setMessage(err.message || 'Verification link is invalid or expired.');
        }
      }
    }
    verify();
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        {status === 'verifying' && (
          <>
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#102D59]" />
            <p className="mt-4 text-sm font-medium text-[#64748B]">{message}</p>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
            <h1 className="mt-4 font-heading text-2xl font-extrabold text-[#102D59]">
              Email Verified!
            </h1>
            <p className="mt-2 text-sm text-[#64748B]">{message}</p>
            <Link
              to="/login"
              className="mt-6 block w-full rounded-xl bg-[#102D59] py-3 text-sm font-bold text-white hover:bg-[#1D4ED8]"
            >
              Proceed to Login
            </Link>
          </>
        )}

        {status === 'error' && (
          <>
            <AlertCircle className="mx-auto h-12 w-12 text-rose-600" />
            <h1 className="mt-4 font-heading text-2xl font-extrabold text-[#102D59]">
              Verification Failed
            </h1>
            <p className="mt-2 text-sm text-[#64748B]">{message}</p>
            <Link
              to="/login"
              className="mt-6 block w-full rounded-xl border border-slate-200 py-3 text-sm font-bold text-[#102D59]"
            >
              Back to Login
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
