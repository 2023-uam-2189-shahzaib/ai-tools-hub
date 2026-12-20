/**
 * AuthContext — provides Firebase auth state and helper functions to the entire app.
 *
 * To add backend integration later:
 *  - Call your own API in sendOtp / verifyOtp / logout
 *  - Store JWT alongside Firebase session if needed
 *  - Replace updateProfile calls with backend profile endpoints
 */
import { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import {
  auth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  PhoneAuthProvider,
  signInWithCredential,
  updateProfile,
  signOut,
  onAuthStateChanged,
  isFirebaseConfigured,
} from '../firebase/config';

const AuthContext = createContext(null);

// How many ms must pass between OTP send attempts (client-side guard)
const OTP_THROTTLE_MS = 10_000;

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true); // true until Firebase resolves initial state
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  // Stores the Firebase ConfirmationResult from signInWithPhoneNumber
  const confirmationResultRef = useRef(null);
  // reCAPTCHA verifier instance
  const recaptchaVerifierRef = useRef(null);
  // Timestamp of last OTP send (client-side throttle)
  const lastOtpSendRef = useRef(0);

  // ── Listen to Firebase auth state ──────────────────────────────────────────
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthLoading(false);
    });
    return unsubscribe;
  }, []);

  // ── Setup / reset reCAPTCHA ────────────────────────────────────────────────
  // We create an invisible reCAPTCHA attached to a hidden div with id="recaptcha-container".
  // Call this before sending OTP, and clearRecaptcha() after errors / resend.
  const setupRecaptcha = useCallback((containerId = 'recaptcha-container') => {
    // Tear down any previous instance
    if (recaptchaVerifierRef.current) {
      try { recaptchaVerifierRef.current.clear(); } catch (_) { /* ignore */ }
      recaptchaVerifierRef.current = null;
    }
    recaptchaVerifierRef.current = new RecaptchaVerifier(auth, containerId, {
      size: 'invisible',
      callback: () => { /* reCAPTCHA solved — OTP request will proceed */ },
      'expired-callback': () => {
        // Token expired; force user to re-trigger
        if (recaptchaVerifierRef.current) {
          try { recaptchaVerifierRef.current.clear(); } catch (_) { /* ignore */ }
          recaptchaVerifierRef.current = null;
        }
      },
    });
    return recaptchaVerifierRef.current;
  }, []);

  const clearRecaptcha = useCallback(() => {
    if (recaptchaVerifierRef.current) {
      try { recaptchaVerifierRef.current.clear(); } catch (_) { /* ignore */ }
      recaptchaVerifierRef.current = null;
    }
  }, []);

  // ── Send OTP ───────────────────────────────────────────────────────────────
  /**
   * @param {string} phoneNumber  E.164 format, e.g. "+923001234567"
   * @param {string} containerId  ID of the hidden DOM element for reCAPTCHA
   * @returns {Promise<void>}     Resolves on success, throws on failure
   */
  const sendOtp = useCallback(async (phoneNumber, containerId = 'recaptcha-container') => {
    if (!isFirebaseConfigured) {
      throw new Error('FIREBASE_NOT_CONFIGURED');
    }

    // Client-side throttle — prevent rapid repeated sends
    const now = Date.now();
    if (now - lastOtpSendRef.current < OTP_THROTTLE_MS) {
      const wait = Math.ceil((OTP_THROTTLE_MS - (now - lastOtpSendRef.current)) / 1000);
      throw new Error(`THROTTLED:${wait}`);
    }

    setSendingOtp(true);
    try {
      const verifier = setupRecaptcha(containerId);
      const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, verifier);
      confirmationResultRef.current = confirmationResult;
      lastOtpSendRef.current = Date.now();
    } catch (err) {
      clearRecaptcha();
      setSendingOtp(false);
      throw err; // re-throw so caller can handle
    }
    setSendingOtp(false);
  }, [setupRecaptcha, clearRecaptcha]);

  // ── Verify OTP ────────────────────────────────────────────────────────────
  /**
   * @param {string} otpCode   6-digit code entered by user
   * @param {string|null} displayName  Optional: set on new user signup
   * @returns {Promise<import('@firebase/auth').User>}
   */
  const verifyOtp = useCallback(async (otpCode, displayName = null) => {
    if (!confirmationResultRef.current) {
      throw new Error('NO_CONFIRMATION_RESULT');
    }
    setVerifyingOtp(true);
    try {
      const result = await confirmationResultRef.current.confirm(otpCode);
      const user = result.user;

      // On signup, set the display name if provided
      if (displayName && displayName.trim() && (!user.displayName || user.displayName !== displayName.trim())) {
        await updateProfile(user, { displayName: displayName.trim() });
        // Refresh local state so currentUser reflects the new displayName
        setCurrentUser({ ...user, displayName: displayName.trim() });
      }

      confirmationResultRef.current = null;
      clearRecaptcha();
      setVerifyingOtp(false);
      return user;
    } catch (err) {
      setVerifyingOtp(false);
      throw err;
    }
  }, [clearRecaptcha]);

  // ── Logout ────────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    clearRecaptcha();
    await signOut(auth);
  }, [clearRecaptcha]);

  const value = {
    currentUser,
    authLoading,
    sendingOtp,
    verifyingOtp,
    isFirebaseConfigured,
    sendOtp,
    verifyOtp,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
