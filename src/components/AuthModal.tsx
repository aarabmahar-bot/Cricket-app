import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { CheckCircle2, Database, Mail, Shield, User, X } from 'lucide-react';

interface AuthModalProps {
  onClose?: () => void;
  allowClose?: boolean;
}

export const AuthModal: React.FC<AuthModalProps> = ({ onClose, allowClose = true }) => {
  const { login, signup, resetPassword, pendingEmailForVerification } = useAuth();

  const [mode, setMode] = useState<'login' | 'signup' | 'confirm_email' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const [msg, setMsg] = useState('');
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (pendingEmailForVerification) {
      setEmail(pendingEmailForVerification);
      setMode('confirm_email');
    }
  }, [pendingEmailForVerification]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setIsError(false);
    setLoading(true);

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      setMsg('Signed in successfully!');
      setTimeout(() => onClose?.(), 800);
    } else {
      setIsError(true);
      setMsg(res.error || 'Invalid email or password.');
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setMsg('');
    setIsError(false);
    setLoading(true);

    const res = await signup(email, password, name, 'user');
    setLoading(false);

    if (res.success) {
      setMode('confirm_email');
    } else {
      setIsError(true);
      setMsg(res.error || 'Failed to create account.');
    }
  };

  const handleResendConfirmation = async () => {
    if (!email) return;
    setMsg('');
    setIsError(false);
    setLoading(true);

    const res = await signup(email, password, name, 'user');
    setLoading(false);

    if (res.success) {
      setMsg(`Confirmation email link resent to ${email}`);
    } else {
      setIsError(true);
      setMsg(res.error || 'Failed to resend confirmation link.');
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setMsg('');
    setIsError(false);
    setLoading(true);

    const res = await resetPassword(email);
    setLoading(false);

    if (res.success) {
      setMsg(`Password reset email sent to ${email}`);
    } else {
      setIsError(true);
      setMsg(res.error || 'Failed to send reset link.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-2xl p-6 text-slate-900 dark:text-slate-100 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                {mode === 'login'
                  ? 'Sign In to Account'
                  : mode === 'signup'
                  ? 'Create New Account'
                  : mode === 'confirm_email'
                  ? 'Check Your Email'
                  : 'Reset Password'}
              </h3>
              <div className="flex items-center gap-1.5 text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">
                <Database className="w-3 h-3" />
                <span>Supabase Email Auth</span>
              </div>
            </div>
          </div>
          {allowClose && onClose && (
            <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {msg && (
          <div
            className={`p-3 rounded-xl border text-xs font-medium ${
              isError
                ? 'bg-rose-50 dark:bg-rose-950/80 border-rose-200 dark:border-rose-500/50 text-rose-700 dark:text-rose-300'
                : 'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-200 dark:border-emerald-500/50 text-emerald-700 dark:text-emerald-300'
            }`}
          >
            {msg}
          </div>
        )}

        {/* MODE 1: LOGIN */}
        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-3 text-xs">
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Email Address</label>
              <input
                required
                type="email"
                placeholder="e.g. user@acb.org"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg p-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Password</label>
              <input
                required
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg p-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => {
                  setMsg('');
                  setMode('forgot');
                }}
                className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
              >
                Forgot Password?
              </button>
              <button
                type="button"
                onClick={() => {
                  setMsg('');
                  setMode('signup');
                }}
                className="text-[11px] text-slate-500 dark:text-slate-400 font-bold hover:text-slate-900 dark:hover:text-white"
              >
                Need an account? Sign up
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-extrabold rounded-xl shadow-lg uppercase tracking-wider text-xs transition-colors cursor-pointer"
            >
              {loading ? 'Signing in...' : 'Log In'}
            </button>
          </form>
        )}

        {/* MODE 2: SIGNUP */}
        {mode === 'signup' && (
          <form onSubmit={handleSignup} className="space-y-3 text-xs">
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Full Name</label>
              <input
                required
                type="text"
                placeholder="e.g. Tariq Mahmood"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg p-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Email Address</label>
              <input
                required
                type="email"
                placeholder="e.g. player@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg p-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Password</label>
              <input
                required
                minLength={6}
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg p-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              A confirmation email link will be sent to your email address to verify your account.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-extrabold rounded-xl shadow-lg uppercase tracking-wider text-xs transition-colors cursor-pointer"
            >
              {loading ? 'Sending Link...' : 'Sign Up'}
            </button>

            <button
              type="button"
              onClick={() => {
                setMsg('');
                setMode('login');
              }}
              className="w-full text-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-bold"
            >
              Already have an account? Log in
            </button>
          </form>
        )}

        {/* MODE 3: EMAIL CONFIRMATION LINK SENT SCREEN */}
        {mode === 'confirm_email' && (
          <div className="space-y-4 text-xs">
            <div className="bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 p-4 rounded-xl text-center space-y-2">
              <Mail className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <div className="font-bold text-slate-900 dark:text-white text-base">Check Your Inbox</div>
              <p className="text-slate-600 dark:text-slate-300 text-xs">
                We sent a confirmation email to <br />
                <span className="text-emerald-600 dark:text-emerald-400 font-bold text-sm">{email}</span>
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3.5 rounded-xl space-y-2 text-slate-600 dark:text-slate-300">
              <div className="font-bold text-slate-900 dark:text-white text-xs">Steps to complete registration:</div>
              <ol className="list-decimal list-inside space-y-1 text-[11px]">
                <li>Open your email inbox.</li>
                <li>Find the email titled <strong>"Confirm your email address"</strong>.</li>
                <li>Click the <span className="text-emerald-600 dark:text-emerald-400 font-bold">"Confirm email address"</span> link.</li>
              </ol>
            </div>

            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-500">Didn't receive the email?</span>
              <button
                type="button"
                disabled={loading}
                onClick={handleResendConfirmation}
                className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline cursor-pointer"
              >
                Resend Link
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setMsg('');
                setMode('login');
              }}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold rounded-xl shadow-lg uppercase tracking-wider text-xs transition-colors cursor-pointer"
            >
              Back to Sign In
            </button>
          </div>
        )}

        {/* MODE 4: FORGOT PASSWORD */}
        {mode === 'forgot' && (
          <form onSubmit={handleForgot} className="space-y-3 text-xs">
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Registered Email</label>
              <input
                required
                type="email"
                placeholder="Enter email..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg p-2.5 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-extrabold rounded-xl shadow-lg uppercase tracking-wider text-xs transition-colors cursor-pointer"
            >
              {loading ? 'Sending Request...' : 'Send Password Reset Link'}
            </button>

            <button
              type="button"
              onClick={() => {
                setMsg('');
                setMode('login');
              }}
              className="w-full text-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-bold"
            >
              Back to Login
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
