import { useEffect } from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ListingFormModal } from '../components/ListingFormModal';
import { useAuth } from '../context/AuthContext';
import type { PropertyItem } from '../types';

interface AddPropertyPageProps {
  onSaved: (property: PropertyItem, statusMessage: string) => void;
}

export function AddPropertyPage({ onSaved }: AddPropertyPageProps) {
  const { user, loading, openAuthModal } = useAuth();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  if (loading) {
    return (
      <main className="mx-auto min-h-[55vh] max-w-4xl px-4 py-16 text-center text-[17.82px] text-[#52675D] sm:px-6">
        Checking your account…
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto min-h-[60vh] max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-2 text-[14.85px] font-bold text-[#1B7A56] hover:text-[#123326]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to properties
        </Link>
        <section className="mt-7 rounded-[28px] border border-[#C6E2D3] bg-white p-7 text-center shadow-sm sm:p-10">
          <ShieldCheck className="mx-auto h-12 w-12 text-[#1B7A56]" aria-hidden="true" />
          <h1 className="mt-4 text-[27.72px] font-bold text-[#123326]">
            Sign in to add a property
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-[16.83px] leading-relaxed text-[#52675D]">
            Your account is used to manage the listing and its contact details. You can start or
            resume your property form after signing in.
          </p>
          <button
            type="button"
            onClick={() =>
              openAuthModal({
                notice: 'Sign in or create an account to save and submit your property listing.',
              })
            }
            className="mt-6 min-h-[52px] rounded-full bg-[#1B7A56] px-7 py-3 text-[15.84px] font-bold text-white hover:bg-[#123326]"
          >
            Sign in or register
          </button>
        </section>
      </main>
    );
  }

  return (
    <ListingFormModal
      open
      pageMode
      editingProperty={null}
      onClose={() => undefined}
      onSaved={onSaved}
    />
  );
}
