import { useState, useCallback } from 'react';
import { LogIn, UserPlus, Mail, Lock, User, Eye, EyeOff, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { signIn, signUp, authError, setAuthError, isSupabase } = useAuth();
  const [mode, setMode] = useState('login'); // login | signup
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState(false);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setLoading(true);
    setAuthError(null);

    if (mode === 'signup') {
      const { error } = await signUp(email, password, fullName);
      if (!error) {
        if (isSupabase) {
          setSignupSuccess(true);
        }
        // In localStorage mode, signUp auto-logs in
      }
    } else {
      await signIn(email, password);
    }
    setLoading(false);
  }, [mode, email, password, fullName, signIn, signUp, setAuthError, isSupabase]);

  const switchMode = () => {
    setMode(m => m === 'login' ? 'signup' : 'login');
    setAuthError(null);
    setSignupSuccess(false);
  };

  if (signupSuccess) {
    return (
      <div className="login-page">
        <div className="login-card animate-fade-up">
          <div className="login-header">
            <div className="login-logo">
              <div className="logo-mark"><span></span><span></span><span></span></div>
              LeadFlow
            </div>
            <div className="login-success-icon">
              <Mail size={28} />
            </div>
            <h2 style={{ fontSize: 20, marginBottom: 6 }}>Check Your Email</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, lineHeight: 1.5 }}>
              We've sent a confirmation link to <strong>{email}</strong>. Click the link to activate your account, then come back here to sign in.
            </p>
          </div>
          <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={() => { setSignupSuccess(false); setMode('login'); }}>
            <LogIn size={16} />
            Back to Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="login-page">
      {/* Background decoration */}
      <div className="login-bg-pattern" />

      <div className="login-card animate-fade-up">
        <div className="login-header">
          <div className="login-logo">
            <div className="logo-mark"><span></span><span></span><span></span></div>
            LeadFlow
          </div>
          <h2 style={{ fontSize: 22, marginBottom: 4 }}>
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
            {mode === 'login'
              ? 'Sign in to manage your leads and pipeline'
              : 'Start managing leads with AI-powered tools'
            }
          </p>
        </div>

        {authError && (
          <div className="login-error animate-fade-up">
            {authError}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <div className="login-field">
              <label className="form-label">Full Name</label>
              <div className="login-input-wrap">
                <User size={15} className="login-input-icon" />
                <input
                  className="form-input login-input"
                  type="text"
                  placeholder="e.g. Jay Rawal"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  required
                  autoComplete="name"
                />
              </div>
            </div>
          )}

          <div className="login-field">
            <label className="form-label">Email</label>
            <div className="login-input-wrap">
              <Mail size={15} className="login-input-icon" />
              <input
                className="form-input login-input"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
          </div>

          <div className="login-field">
            <label className="form-label">Password</label>
            <div className="login-input-wrap">
              <Lock size={15} className="login-input-icon" />
              <input
                className="form-input login-input"
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              />
              <button
                type="button"
                className="login-show-pass"
                onClick={() => setShowPass(!showPass)}
                tabIndex={-1}
              >
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <button
            className="btn btn-primary btn-lg login-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="login-spinner" />
                {mode === 'login' ? 'Signing in...' : 'Creating account...'}
              </>
            ) : (
              <>
                {mode === 'login' ? <LogIn size={16} /> : <UserPlus size={16} />}
                {mode === 'login' ? 'Sign In' : 'Create Account'}
                <ArrowRight size={14} />
              </>
            )}
          </button>
        </form>

        <div className="login-divider">
          <span>or</span>
        </div>

        <button className="btn btn-ghost login-switch" onClick={switchMode}>
          {mode === 'login'
            ? "Don't have an account? Sign up"
            : 'Already have an account? Sign in'
          }
        </button>

        <div className="login-features">
          <div className="login-feature">
            <Sparkles size={13} />
            AI Follow-ups
          </div>
          <div className="login-feature">
            <Mail size={13} />
            Email Tracking
          </div>
        </div>
      </div>

      {!isSupabase && (
        <div className="login-offline-note animate-fade-up" style={{ animationDelay: '0.2s' }}>
          Running in offline mode — data stored locally
        </div>
      )}
    </div>
  );
}
