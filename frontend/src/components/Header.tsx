import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Phone,
  Plus,
  ShieldCheck,
  Trees,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  onNavigateSection: (section: 'home' | 'buy' | 'rent' | 'contact') => void;
  onAddFreeListing: () => void;
}

export function Header({ onNavigateSection, onAddFreeListing }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, openAuthModal, logout } = useAuth();
  const navigate = useNavigate();

  const handleNavClick = (target: 'home' | 'buy' | 'rent' | 'contact') => {
    setMobileMenuOpen(false);
    onNavigateSection(target);
  };

  const handleAccountAction = () => {
    setMobileMenuOpen(false);
    if (!user) {
      openAuthModal();
      return;
    }
    navigate('/account');
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      <div className="bg-gradient-to-r from-[#1B7A56] to-[#3B9E6D] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-2 text-[11.88px] sm:px-6 sm:text-[13.86px]">
          <p className="font-medium">Your next chapter begins in Madurai.</p>
          <div className="flex items-center gap-6">
            <a
              href="mailto:hello@landnest.in"
              className="hidden items-center gap-2 transition-colors hover:text-[#E7F5EE] sm:inline-flex"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>hello@landnest.in</span>
            </a>
            <a
              href="tel:+914522530100"
              className="inline-flex items-center gap-2 transition-colors hover:text-[#E7F5EE]"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">+91 452 253 0100</span>
              <span className="sm:hidden">Call us</span>
            </a>
          </div>
        </div>
      </div>

      <div className="border-b border-[#C6E2D3] bg-[#F7FBF8]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:py-3.5">
          {/* Logo */}
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="inline-flex items-center gap-3 shrink-0 rounded-full py-1 pr-2"
            aria-label="Landnest home"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1B7A56] text-white shadow-sm">
              <Trees className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="text-[19.8px] sm:text-[21.78px] font-bold tracking-tight text-[#123326]">
              landnest.
            </span>
          </Link>

          {/* Desktop Navigation Links (>= 1024px) */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-6 xl:gap-8">
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className="min-h-[44px] px-1 text-[16.83px] font-medium text-[#123326] hover:text-[#1B7A56] transition-colors whitespace-nowrap"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('buy')}
              className="min-h-[44px] px-1 text-[16.83px] font-medium text-[#123326] hover:text-[#1B7A56] transition-colors whitespace-nowrap"
            >
              Buy Properties
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('rent')}
              className="min-h-[44px] px-1 text-[16.83px] font-medium text-[#123326] hover:text-[#1B7A56] transition-colors whitespace-nowrap"
            >
              Rent Properties
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('contact')}
              className="min-h-[44px] px-1 text-[16.83px] font-medium text-[#123326] hover:text-[#1B7A56] transition-colors whitespace-nowrap"
            >
              Contact Us
            </button>
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/account"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#C6E2D3] bg-white px-4 py-2 text-[13.86px] font-bold text-[#123326] hover:bg-[#E7F5EE] transition-colors"
                >
                  <LayoutDashboard className="h-4 w-4 text-[#1B7A56]" aria-hidden="true" />
                  <span>My Properties</span>
                </Link>
                {user.role === 'ADMIN' && (
                  <Link
                    to="/admin"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#1B7A56]/30 bg-[#E7F5EE] px-4 py-2 text-[13.86px] font-bold text-[#1B7A56] hover:bg-[#E6F4F1] transition-colors"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Admin</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => void logout()}
                  aria-label="Sign out"
                  title="Sign out"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C6E2D3] bg-white text-[#123326] hover:bg-[#E7F5EE] transition-colors"
                >
                  <LogOut className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() =>
                  openAuthModal({
                    onAuthenticated: (loggedInUser) => {
                      navigate(loggedInUser.role === 'ADMIN' ? '/admin' : '/account');
                    },
                  })
                }
                aria-label="Login or Register"
                title="Login or Register"
                className="inline-flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-full border border-[#C6E2D3] bg-white px-3.5 text-[#123326] hover:bg-[#E7F5EE] transition-colors"
              >
                <UserIcon className="h-5 w-5 text-[#1B7A56]" aria-hidden="true" />
                <span className="text-[13.86px] font-bold">Sign In</span>
              </button>
            )}

            <button
              type="button"
              onClick={onAddFreeListing}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#1B7A56] px-5 py-2.5 text-[15.84px] xl:text-[16.83px] font-bold text-white shadow-sm transition hover:bg-[#0F766E] active:scale-[0.98] whitespace-nowrap"
            >
              <span>Add Free Listing</span>
              <Plus className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Mobile & Tablet Compact Controls (<1024px) */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={handleAccountAction}
              aria-label={user ? 'My Account' : 'Login or Register'}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C6E2D3] bg-white text-[#123326] hover:bg-[#E7F5EE] transition-colors"
            >
              <UserIcon className="h-5 w-5 text-[#1B7A56]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-menu"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C6E2D3] bg-[#E7F5EE] text-[#123326] hover:bg-[#E6F4F1] transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Mobile Menu */}
        {mobileMenuOpen && (
          <nav
            id="mobile-navigation-menu"
            aria-label="Mobile navigation"
            className="lg:hidden border-t border-[#C6E2D3] bg-[#F7FBF8] px-4 py-4 space-y-2"
          >
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className="flex min-h-[48px] w-full items-center rounded-2xl px-4 py-3 text-left text-[15.84px] font-bold text-[#123326] hover:bg-[#E7F5EE]"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('buy')}
              className="flex min-h-[48px] w-full items-center rounded-2xl px-4 py-3 text-left text-[15.84px] font-bold text-[#123326] hover:bg-[#E7F5EE]"
            >
              Buy Properties
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('rent')}
              className="flex min-h-[48px] w-full items-center rounded-2xl px-4 py-3 text-left text-[15.84px] font-bold text-[#123326] hover:bg-[#E7F5EE]"
            >
              Rent Properties
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('contact')}
              className="flex min-h-[48px] w-full items-center rounded-2xl px-4 py-3 text-left text-[15.84px] font-bold text-[#123326] hover:bg-[#E7F5EE]"
            >
              Contact Us
            </button>

            {user && (
              <>
                <Link
                  to="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[48px] w-full items-center gap-2 rounded-2xl px-4 py-3 text-[15.84px] font-bold text-[#1B7A56] hover:bg-[#E7F5EE]"
                >
                  <LayoutDashboard className="h-5 w-5" aria-hidden="true" />
                  <span>My Properties</span>
                </Link>
                {user.role === 'ADMIN' && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[48px] w-full items-center gap-2 rounded-2xl px-4 py-3 text-[15.84px] font-bold text-[#1B7A56] hover:bg-[#E7F5EE]"
                  >
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                    <span>Admin Dashboard</span>
                  </Link>
                )}
              </>
            )}

            <div className="pt-2 space-y-2 border-t border-[#C6E2D3]">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onAddFreeListing();
                }}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#1B7A56] px-5 py-3 text-[15.84px] font-bold text-white hover:bg-[#0F766E]"
              >
                <span>Add Free Listing</span>
                <Plus className="h-5 w-5" aria-hidden="true" />
              </button>

              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    void logout();
                  }}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#C6E2D3] bg-white px-5 py-3 text-[15.84px] font-bold text-[#123326] hover:bg-[#E7F5EE]"
                >
                  <LogOut className="h-5 w-5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal();
                  }}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#C6E2D3] bg-white px-5 py-3 text-[15.84px] font-bold text-[#123326] hover:bg-[#E7F5EE]"
                >
                  <UserIcon className="h-5 w-5 text-[#1B7A56]" aria-hidden="true" />
                  <span>Login / Register</span>
                </button>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
