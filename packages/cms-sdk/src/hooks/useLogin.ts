import {useRef, useState} from 'react';

import {login} from '../auth/authService';
import {validateLogin} from '../auth/authValidation';
import {normalizeAuthError} from '../auth/authError';

import {useRuntime} from '../debug/state';

export function useLogin() {
  const runtime = useRuntime();
  const [username, setUsername] = useState('ajayhit2@hotmail.com');
  const [password, setPassword] = useState('Abc@12345');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Prevent duplicate login requests
  const submitting = useRef(false);

  function clearError() {
    setError('');
  }

  async function submit(): Promise<void> {
    if (submitting.current) {
      return;
    }

    clearError();

    const normalizedUsername = username.trim();

    // Validate login form
    const validationError = validateLogin(
      normalizedUsername,
      password,
    );

    if (validationError) {
      setError(validationError);
      return;
    }

    submitting.current = true;
    setLoading(true);

    try {
      const tokens = await login(normalizedUsername, password, runtime.product);
      const {role} = tokens;

      // Clear password after successful login
      setPassword('');

      // Update Redux session
      runtime.signIn({
        name: tokens.name ?? normalizedUsername,
        role,
        accessToken: tokens.accessToken,
      });

      if (role === 'CE') {
        try {
          await runtime.refreshCeProfileStatus();
        } catch (profileError) {
          if (__DEV__) {
            console.error('[CE] Profile status request failed:', profileError);
          }
        }
      }
    } catch (err) {
      const authError = normalizeAuthError(err);

      setError(authError.message);
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  return {
    // Form state
    username,
    setUsername,
    password,
    setPassword,

    // Operation state
    loading,
    error,
    setError,

    // Actions
    clearError,
    submit,
  };
}
