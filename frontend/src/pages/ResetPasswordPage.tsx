import { useState, type FormEvent } from 'react';
import { Lock } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ApiError, apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { openAuthModal } = useAuth();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    if (password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await apiFetch('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword: password }),
      });
      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to reset your password. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignIn = () => {
    navigate('/', { replace: true });
    openAuthModal({ notice: 'Your password has been reset. Sign in with your new password.' });
  };

  return (
    <main className="mx-auto max-w-lg px-4 sm:px-6 py-12 sm:py-16">
      <section className="rounded-[28px] border border-[#C6E2D3] bg-white p-6 sm:p-9 shadow-sm">
        <h1 className="text-center text-[25.74px] font-bold text-[#123326]">
          Reset your password
        </h1>
        {success ? (
          <div className="mt-5 space-y-5 text-center">
            <p role="status" className="rounded-2xl border border-[#1B7A56] bg-[#E7F5EE] p-4 text-[14px] font-bold text-[#123326]">
              Password reset successfully. You can now sign in.
            </p>
            <button
              type="button"
              onClick={handleSignIn}
              className="min-h-[50px] rounded-full bg-[#1B7A56] px-7 py-3 text-[14px] font-bold text-white hover:bg-[#0F766E]"
            >
              Sign In
            </button>
          </div>
        ) : !token ? (
          <div className="mt-5 space-y-5 text-center">
            <p role="alert" className="text-[14px] text-[#8A4A18]">
              This password reset link is invalid. Request a new link from the sign-in window.
            </p>
            <button
              type="button"
              onClick={() => {
                navigate('/', { replace: true });
                openAuthModal();
              }}
              className="min-h-[50px] rounded-full bg-[#1B7A56] px-7 py-3 text-[14px] font-bold text-white hover:bg-[#0F766E]"
            >
              Back to Sign In
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <p className="text-center text-[14px] text-[#52675D]">
              Choose a new password with at least 8 characters, including a letter and a number.
            </p>
            <div>
              <label htmlFor="reset-password" className="mb-1.5 block text-[14px] font-bold">
                New password
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#1B7A56]"
                  aria-hidden="true"
                />
                <input
                  id="reset-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="min-h-[52px] w-full rounded-2xl border border-[#C6E2D3] bg-[#F7FBF8] pl-12 pr-4 text-[14px]"
                />
              </div>
            </div>
            <div>
              <label htmlFor="reset-password-confirm" className="mb-1.5 block text-[14px] font-bold">
                Confirm new password
              </label>
              <input
                id="reset-password-confirm"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="min-h-[52px] w-full rounded-2xl border border-[#C6E2D3] bg-[#F7FBF8] px-4 text-[14px]"
              />
            </div>
            {error && (
              <p role="alert" className="rounded-xl border border-[#D8B490] bg-[#FDF3E7] px-4 py-3 text-[14px] font-bold text-[#8A4A18]">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[52px] w-full rounded-full bg-[#1B7A56] px-6 py-3 text-[14px] font-bold text-white hover:bg-[#0F766E] disabled:opacity-60"
            >
              {submitting ? 'Updating password...' : 'Update Password'}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
