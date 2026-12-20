import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getAuthErrorMessage, validateE164Phone } from '../../utils/authErrors';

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

export default function SignupPage() {
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState('');
  const [countryCode, setCountryCode] = useState(COUNTRY_CODES[0]);
  const [localNumber, setLocalNumber] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { sendOtp, sendingOtp, isFirebaseConfigured } = useAuth();
  const navigate = useNavigate();

  const validatePhone = useCallback(() => {
    const full = `${countryCode.code}${localNumber.trim()}`;
    const { valid, message } = validateE164Phone(full);
    setFieldError(valid ? '' : message);
    return valid ? full : null;
  }, [countryCode.code, localNumber]);

  const validateName = useCallback(() => {
    if (!name.trim() || name.trim().length < 2) {
      setNameError('Please enter your full name (at least 2 characters).');
      return false;
    }
    setNameError('');
    return true;
  }, [name]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    const nameOk = validateName();
    const phoneNumber = validatePhone();
    if (!nameOk || !phoneNumber) return;

    setIsSubmitting(true);
    try {
      await sendOtp(phoneNumber, 'recaptcha-signup');
      navigate('/verify-otp', {
        state: { phone: phoneNumber, name: name.trim(), mode: 'signup', redirectTo: '/dashboard' },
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
      <div id="recaptcha-signup" />

      <div className="auth-card">
        <Link to="/" className="auth-logo">
          <div className="auth-logo-icon">🤖</div>
          AI Tools Hub
        </Link>

        <div className="auth-header">
          <h1>Create account</h1>
          <p>Join thousands discovering the best AI tools daily.</p>
        </div>

        {!isFirebaseConfigured && <FirebaseSetupBanner />}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {/* Name */}
          <div className="form-group">
            <label className="form-label" htmlFor="signup-name">Full Name</label>
            <input
              id="signup-name"
              className="input"
              type="text"
              placeholder="Your full name"
              value={name}
              onChange={(e) => { setName(e.target.value); setNameError(''); setSubmitError(''); }}
              onBlur={validateName}
              aria-label="Full name"
              disabled={loading}
              autoComplete="name"
              style={nameError ? { borderColor: 'rgba(239,68,68,0.6)', boxShadow: '0 0 0 3px rgba(239,68,68,0.1)' } : {}}
            />
            {nameError && (
              <span style={{ color: '#fca5a5', fontSize: '0.78rem' }}>{nameError}</span>
            )}
          </div>

          {/* Phone */}
          <div className="form-group">
            <label className="form-label" htmlFor="signup-phone">Phone Number</label>
            <div className={`phone-field${fieldError ? ' error' : ''}`}>
              <div className="phone-field-flag">
                <select
                  id="signup-country-code"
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
                id="signup-phone"
                type="tel"
                placeholder="3001234567"
                value={localNumber}
                onChange={(e) => {
                  setLocalNumber(e.target.value.replace(/[^\d\s\-()]/g, ''));
                  setFieldError('');
                  setSubmitError('');
                }}
                onBlur={validatePhone}
                aria-label="Local phone number"
                disabled={loading}
                autoComplete="tel-national"
              />
            </div>
            {fieldError ? (
              <span style={{ color: '#fca5a5', fontSize: '0.78rem' }}>{fieldError}</span>
            ) : (
              <span className="form-hint">We&apos;ll send a one-time code to verify your number.</span>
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
            id="signup-submit"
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
              'Create Account →'
            )}
          </button>
        </form>

        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '16px', lineHeight: 1.6 }}>
          By signing up, you agree to our{' '}
          <a href="#" style={{ color: 'var(--primary-light)' }}>Terms of Service</a> and{' '}
          <a href="#" style={{ color: 'var(--primary-light)' }}>Privacy Policy</a>.
        </p>

        <div className="auth-footer">
          Already have an account?{' '}
          <Link to="/login">Log in</Link>
        </div>
      </div>
    </div>
  );
}
