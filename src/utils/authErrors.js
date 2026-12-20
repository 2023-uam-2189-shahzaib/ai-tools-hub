/**
 * Maps Firebase Auth error codes to user-friendly messages.
 * Add more codes as needed.
 */
export function getAuthErrorMessage(error) {
  if (!error) return 'An unexpected error occurred. Please try again.';

  const code = error?.code || '';
  const message = error?.message || '';

  // Custom app errors
  if (message === 'FIREBASE_NOT_CONFIGURED') {
    return 'Firebase is not configured. Please follow the setup steps in README.md.';
  }
  if (message === 'NO_CONFIRMATION_RESULT') {
    return 'OTP session expired. Please go back and request a new code.';
  }
  if (message?.startsWith('THROTTLED:')) {
    const secs = message.split(':')[1];
    return `Please wait ${secs} second${secs === '1' ? '' : 's'} before requesting another OTP.`;
  }

  // Firebase error codes
  switch (code) {
    case 'auth/invalid-phone-number':
      return 'The phone number is invalid. Please enter a valid international number.';
    case 'auth/missing-phone-number':
      return 'Please enter a phone number.';
    case 'auth/quota-exceeded':
      return 'SMS quota exceeded. Please try again later.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact support.';
    case 'auth/invalid-verification-code':
      return 'The OTP code is incorrect. Please check and try again.';
    case 'auth/code-expired':
      return 'The OTP code has expired. Please request a new one.';
    case 'auth/missing-verification-code':
      return 'Please enter the OTP code.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes before trying again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection and try again.';
    case 'auth/captcha-check-failed':
      return 'reCAPTCHA verification failed. Please refresh the page and try again.';
    case 'auth/web-storage-unsupported':
      return 'Your browser does not support web storage. Please enable cookies and try again.';
    default:
      return 'An error occurred. Please try again.';
  }
}

/**
 * Validates an E.164 phone number string.
 * @param {string} phone - e.g. "+923001234567"
 * @returns {{ valid: boolean, message: string }}
 */
export function validateE164Phone(phone) {
  // E.164: +[country code][number], 7-15 digits total after the +
  const e164Regex = /^\+[1-9]\d{6,14}$/;
  if (!phone || !phone.trim()) {
    return { valid: false, message: 'Phone number is required.' };
  }
  if (!e164Regex.test(phone.trim())) {
    return { valid: false, message: 'Enter a valid number in international format, e.g. +923001234567.' };
  }
  return { valid: true, message: '' };
}
