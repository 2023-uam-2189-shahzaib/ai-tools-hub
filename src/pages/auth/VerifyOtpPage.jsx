import { useState, useRef, useEffect, useCallback } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getAuthErrorMessage } from '../../utils/authErrors';

// Resend countdown in seconds
const RESEND_COUNTDOWN = 10;

export default function VerifyOtpPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const { phone, name, mode, redirectTo = '/dashboard' } = location.state || {};

  // Redirect back if no phone state (e.g. direct URL access)
  useEffect(() => {
    if (!phone) {
      navigate(mode === 'signup' ? '/signup' : '/login', { replace: true });
    }
  }, [phone, mode, navigate]);

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState(false); // triggers shake animation
  const [submitError, setSubmitError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [countdown, setCountdown] = useState(RESEND_COUNTDOWN);
  const [isResending, setIsResending] = useState(false);
  const [hasResent, setHasResent] = useState(false);

  const inputRefs = useRef([]);
  const countdownRef = useRef(null);

  const { verifyOtp, sendOtp, verifyingOtp, sendingOtp, isFirebaseConfigured } = useAuth();

  // ── Start countdown ────────────────────────────────────────────────────────
  const startCountdown = useCallback(() => {
    setCountdown(RESEND_COUNTDOWN);
    clearInterval(countdownRef.current);
    countdownRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) { clearInterval(countdownRef.current); return 0; }
        return prev - 1;
      });
    }, 1000);
  }, []);

  useEffect(() => {
    startCountdown();
    return () => clearInterval(countdownRef.current);
  }, [startCountdown]);

  // Auto-focus first input on mount
  useEffect(() => {
    if (phone) setTimeout(() => inputRefs.current[0]?.focus(), 150);
  }, [phone]);

  // ── OTP input handlers ─────────────────────────────────────────────────────
  const handleChange = (index, value) => {
    // Only accept a single digit
    const digit = value.replace(/\D/g, '').slice(-1);
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);
    setSubmitError('');
    setOtpError(false);

    // Auto-advance
    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all 6 digits filled
    if (digit && newOtp.every(Boolean)) {
      submitOtp(newOtp.join(''));
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (otp[index]) {
        // Clear current
        const newOtp = [...otp];
        newOtp[index] = '';
        setOtp(newOtp);
      } else if (index > 0) {
        // Move back
        inputRefs.current[index - 1]?.focus();
      }
    }
    if (e.key === 'ArrowLeft' && index > 0) inputRefs.current[index - 1]?.focus();
    if (e.key === 'ArrowRight' && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const newOtp = Array(6).fill('');
    pasted.split('').forEach((char, i) => { newOtp[i] = char; });
    setOtp(newOtp);
    setSubmitError('');
    setOtpError(false);
    const lastFilled = Math.min(pasted.length - 1, 5);
    inputRefs.current[lastFilled]?.focus();
    if (pasted.length === 6) {
      submitOtp(pasted);
    }
  };

  // ── Verify OTP ─────────────────────────────────────────────────────────────
  const submitOtp = useCallback(async (code) => {
    if (!code || code.length < 6) {
      setSubmitError('Please enter all 6 digits.');
      return;
    }
    setSubmitError('');
    try {
      await verifyOtp(code, mode === 'signup' ? name : null);
      setSuccessMessage('✅ Verified! Redirecting…');
      setTimeout(() => navigate(redirectTo, { replace: true }), 800);
    } catch (err) {
      setOtpError(true);
      setSubmitError(getAuthErrorMessage(err));
      // Clear OTP on bad code so user re-enters
      if (err?.code === 'auth/invalid-verification-code' || err?.code === 'auth/code-expired') {
        setOtp(['', '', '', '', '', '']);
        setTimeout(() => inputRefs.current[0]?.focus(), 100);
      }
    }
  }, [verifyOtp, mode, name, redirectTo, navigate]);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    submitOtp(otp.join(''));
  };

  // ── Resend OTP ─────────────────────────────────────────────────────────────
  const handleResend = async () => {
    if (countdown > 0 || isResending || sendingOtp) return;
    setIsResending(true);
    setSubmitError('');
    setSuccessMessage('');
    setOtp(['', '', '', '', '', '']);
    setOtpError(false);
    try {
      const containerId = mode === 'signup' ? 'recaptcha-signup-resend' : 'recaptcha-login-resend';
      await sendOtp(phone, containerId);
      setHasResent(true);
      startCountdown();
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    } catch (err) {
      setSubmitError(getAuthErrorMessage(err));
    } finally {
      setIsResending(false);
    }
  };

  const loading = verifyingOtp;
  const canResend = countdown === 0 && !isResending && !sendingOtp && isFirebaseConfigured;

  if (!phone) return null; // will redirect in useEffect

  return (
    <div className="auth-page">
      {/* Resend reCAPTCHA anchors */}
      <div id="recaptcha-login-resend" />
      <div id="recaptcha-signup-resend" />

      <div className="auth-card">
        <Link to="/" className="auth-logo">
          <div className="auth-logo-icon">🤖</div>
          AI Tools Hub
        </Link>

        <div className="auth-header">
          <div style={{ fontSize: '2.4rem', marginBottom: '12px' }}>📱</div>
          <h1>Enter OTP</h1>
          <p>
            We sent a 6-digit code to<br />
            <strong style={{ color: 'var(--text-primary)' }}>{phone}</strong>
          </p>
        </div>

        {hasResent && !submitError && (
          <div className="alert alert-success" role="status" style={{ marginBottom: '16px' }}>
            <span className="alert-icon">✅</span>
            <span>A new OTP has been sent to your phone.</span>
          </div>
        )}

        {successMessage && (
          <div className="alert alert-success" role="status" style={{ marginBottom: '16px' }}>
            <span className="alert-icon">✅</span>
            <span>{successMessage}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleFormSubmit} noValidate>
          <div className="form-group">
            <label
              className="form-label"
              style={{ textAlign: 'center', width: '100%' }}
            >
              6-digit verification code
            </label>

            <div className="otp-inputs" onPaste={handlePaste} aria-label="OTP input">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => (inputRefs.current[i] = el)}
                  id={`otp-digit-${i}`}
                  className={`otp-input${digit ? ' filled' : ''}${otpError ? ' error-state' : ''}`}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  aria-label={`OTP digit ${i + 1}`}
                  disabled={loading || !!successMessage}
                  autoComplete={i === 0 ? 'one-time-code' : 'off'}
                />
              ))}
            </div>

            {submitError && (
              <div className="alert alert-error" role="alert" style={{ marginTop: '8px' }}>
                <span className="alert-icon">⚠️</span>
                <span>{submitError}</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            id="otp-verify-submit"
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '14px', gap: '10px' }}
            disabled={loading || !!successMessage || !isFirebaseConfigured}
          >
            {loading ? (
              <>
                <span className="spinner spinner-sm" />
                Verifying…
              </>
            ) : (
              'Verify & Continue →'
            )}
          </button>
        </form>

        {/* Resend */}
        <div className="resend-timer" style={{ marginTop: '16px' }}>
          {countdown > 0 ? (
            <span>
              Resend code in{' '}
              <strong style={{ color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>
                00:{String(countdown).padStart(2, '0')}
              </strong>
            </span>
          ) : (
            <span>
              Didn&apos;t receive it?{' '}
              <button
                className="resend-link"
                onClick={handleResend}
                disabled={!canResend}
                aria-disabled={!canResend}
                style={!canResend ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
              >
                {isResending || sendingOtp ? 'Sending…' : 'Resend OTP'}
              </button>
            </span>
          )}
        </div>

        <div className="auth-footer" style={{ marginTop: '16px' }}>
          Wrong number?{' '}
          <Link to={mode === 'signup' ? '/signup' : '/login'}>Go back</Link>
        </div>
      </div>
    </div>
  );
}
