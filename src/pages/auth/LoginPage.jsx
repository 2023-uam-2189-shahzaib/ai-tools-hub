import { useState, useRef, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getAuthErrorMessage, validateE164Phone } from '../../utils/authErrors';

// Country code selector data (common ones; extend as needed)
const COUNTRY_CODES = [
  { code: '+92', flag: '🇵🇰', label: 'PK' },
  { code: '+1',  flag: '🇺🇸', label: 'US' },
  { code: '+44', flag: '🇬🇧', label: 'GB' },
  { code: '+91', flag: '🇮🇳', label: 'IN' },
  { code: '+971',flag: '🇦🇪', label: 'AE' },
  { code: '+966',flag: '🇸🇦', label: 'SA' },
  { code: '+49', flag: '🇩🇪', label: 'DE' },
  { code: '+33', flag: '🇫🇷', label: 'FR' },
  { code: '+86', flag: '🇨🇳', label: 'CN' },
  { code: '+81', flag: '🇯🇵', label: 'JP' },
];

function FirebaseSetupBanner() {
  return (
    <div className="setup-banner">
      <h3>⚠️ Firebase not configured</h3>
      <ol>
        <li>Create a project at <strong>console.firebase.google.com</strong></li>
        <li>Enable <strong>Phone Authentication</strong></li>
        <li>Copy <code>.env.example</code> → <code>.env</code> and fill in your credentials</li>
        <li>Restart the dev server</li>
      </ol>
      <p style={{ marginTop: '10px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
        See <strong>README.md</strong> for full setup instructions.
      </p>
    </div>
  );
}

export default function LoginPage() {
  const [countryCode, setCountryCode] = useState(COUNTRY_CODES[0]);
  const [localNumber, setLocalNumber] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { sendOtp, sendingOtp, isFirebaseConfigured } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const validate = useCallback(() => {
    const full = `${countryCode.code}${localNumber.trim()}`;
    const { valid, message } = validateE164Phone(full);
    setFieldError(valid ? '' : message);
    return valid ? full : null;
  }, [countryCode.code, localNumber]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    const phoneNumber = validate();
    if (!phoneNumber) return;

    setIsSubmitting(true);
    try {
      await sendOtp(phoneNumber, 'recaptcha-login');
      navigate('/verify-otp', {
        state: { phone: phoneNumber, mode: 'login', redirectTo: from },
      });
    } catch (err) {
      setSubmitError(getAuthErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const loading = isSubmitting || sendingOtp;

  return (
    <div className="auth-page">
      {/* Invisible reCAPTCHA anchor */}
      <div id="recaptcha-login" />

      <div className="auth-card">
        <Link to="/" className="auth-logo">
          <div className="auth-logo-icon">🤖</div>
          AI Tools Hub
        </Link>

        <div className="auth-header">
          <h1>Welcome back</h1>
          <p>Enter your phone number to receive a verification code.</p>
        </div>

        {!isFirebaseConfigured && <FirebaseSetupBanner />}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="login-phone">Phone Number</label>
            <div className={`phone-field${fieldError ? ' error' : ''}`}>
              <div className="phone-field-flag">
                <select
                  id="login-country-code"
                  aria-label="Country code"
                  value={countryCode.code}
                  onChange={(e) => {
                    const found = COUNTRY_CODES.find((c) => c.code === e.target.value);
                    if (found) setCountryCode(found);
                    setFieldError('');
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    outline: 'none',
                    padding: 0,
                  }}
                >
                  {COUNTRY_CODES.map((c) => (
                    <option key={c.code} value={c.code} style={{ background: 'var(--bg-card)' }}>
                      {c.flag} {c.code}
                    </option>
                  ))}
                </select>
              </div>
              <input
                id="login-phone"
                type="tel"
                placeholder="3001234567"
                value={localNumber}
                onChange={(e) => {
                  setLocalNumber(e.target.value.replace(/[^\d\s\-()]/g, ''));
                  setFieldError('');
                  setSubmitError('');
                }}
                onBlur={validate}
                aria-label="Local phone number"
                aria-describedby="login-phone-hint"
                disabled={loading}
                autoComplete="tel-national"
              />
            </div>
            {fieldError ? (
              <span style={{ color: '#fca5a5', fontSize: '0.78rem' }}>{fieldError}</span>
            ) : (
              <span id="login-phone-hint" className="form-hint">
                Enter your number without the country code prefix.
              </span>
            )}
          </div>

          {submitError && (
            <div className="alert alert-error" role="alert">
              <span className="alert-icon">⚠️</span>
              <span>{submitError}</span>
            </div>
          )}

          <button
            type="submit"
            id="login-submit"
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '14px', gap: '10px' }}
            disabled={loading || !isFirebaseConfigured}
          >
            {loading ? (
              <>
                <span className="spinner spinner-sm" />
                Sending OTP…
              </>
            ) : (
              'Send OTP Code →'
            )}
          </button>
        </form>

        <div className="auth-footer">
          Don&apos;t have an account?{' '}
          <Link to="/signup">Sign up for free</Link>
        </div>
      </div>
    </div>
  );
}
