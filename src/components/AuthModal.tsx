import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { AuthUser } from '../types/recipe';
import { login, register } from '../utils/api';

export type AuthMode = 'login' | 'register';

interface AuthModalProps {
  isOpen: boolean;
  initialMode: AuthMode;
  noteMessage?: string;
  onClose: () => void;
  onAuthenticated: (user: AuthUser, mode: AuthMode) => void;
}

export default function AuthModal({
  isOpen,
  initialMode,
  noteMessage,
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [nameErr, setNameErr] = useState(false);
  const [emailErr, setEmailErr] = useState(false);
  const [passErr, setPassErr] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setNameErr(false);
      setEmailErr(false);
      setPassErr(false);
      setServerError('');
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isRegister = mode === 'register';

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setNameErr(false);
    setEmailErr(false);
    setPassErr(false);
    setServerError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    const badName = isRegister && !/^[a-zA-Z\s\-']{2,60}$/.test(cleanName);
    const badEmail = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);
    const badPass = isRegister ? password.length < 6 : password.length === 0;

    setNameErr(badName);
    setEmailErr(badEmail);
    setPassErr(badPass);
    setServerError('');

    if (badName || badEmail || badPass) return;

    setSubmitting(true);
    try {
      const user = isRegister
        ? await register(cleanName, cleanEmail, password)
        : await login(cleanEmail, password);
      setName('');
      setEmail('');
      setPassword('');
      onAuthenticated(user, mode);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative bg-white rounded-2xl w-full max-w-[440px] p-6 sm:p-7 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign in dialog"
          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white border border-border-sage flex items-center justify-center text-text-muted hover:text-secondary hover:bg-bg-light transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 id="auth-modal-heading" className="text-2xl font-bold text-secondary mb-1 pr-8">
          {isRegister ? 'Create Your Account' : 'Sign In to PickyPantry'}
        </h2>
        <p className="text-sm text-text-muted mb-5">
          {noteMessage || 'Access your account to share and manage recipes.'}
        </p>

        <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-bg-light border border-border-sage mb-5">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer ${
              !isRegister
                ? 'bg-white text-primary shadow-sm'
                : 'text-text-muted hover:text-secondary'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer ${
              isRegister
                ? 'bg-white text-primary shadow-sm'
                : 'text-text-muted hover:text-secondary'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {isRegister && (
            <div>
              <label htmlFor="auth-name" className="block font-semibold text-sm text-secondary mb-1.5">
                Full Name *
              </label>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-sage text-base focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              {nameErr && (
                <p className="text-danger text-xs mt-1">
                  Name must be 2-60 letters and spaces.
                </p>
              )}
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block font-semibold text-sm text-secondary mb-1.5">
              Email Address *
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-sage text-base focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            {emailErr && (
              <p className="text-danger text-xs mt-1">
                Please enter a valid email address.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="auth-password" className="block font-semibold text-sm text-secondary mb-1.5">
              Password *
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isRegister ? 'Minimum 6 characters' : 'Enter your password'}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-sage text-base focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            {passErr && (
              <p className="text-danger text-xs mt-1">
                {isRegister
                  ? 'Password must be at least 6 characters.'
                  : 'Please enter your password.'}
              </p>
            )}
          </div>

          {serverError && (
            <p className="text-danger text-sm font-medium bg-danger/8 border border-danger/20 rounded-lg px-3 py-2">
              {serverError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[44px] px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-dark disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting
              ? isRegister
                ? 'Creating Account...'
                : 'Signing In...'
              : isRegister
                ? 'Create Account'
                : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
