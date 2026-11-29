import {
  useCallback, useEffect, useRef, useState,
} from 'react';
import {
  EMPTY_VALUES, firstInvalidField, validateAll, validateField,
} from './validation';

/** @typedef {'idle' | 'invalid' | 'success'} FormStatus */

/**
 * Controlled state and handlers for the local-only registration form.
 *
 * Values stay in React memory only. Nothing is sent, logged or stored, and
 * the hook makes no network, storage or URL calls.
 *
 * @returns {{
 *   values: typeof EMPTY_VALUES,
 *   errors: Partial<Record<keyof typeof EMPTY_VALUES, string>>,
 *   status: FormStatus,
 *   errorCount: number,
 *   registerField: (id: string) => (element: HTMLElement | null) => void,
 *   handleChange: (event: { target: { id: string, value: string } }) => void,
 *   handleSubmit: (event: { preventDefault: () => void }) => void,
 *   handleReset: () => void,
 * }}
 */
export default function useRegistrationForm() {
  const [values, setValues] = useState(EMPTY_VALUES);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  // Field id to focus after the next render (set by submit/reset).
  const [focusTarget, setFocusTarget] = useState(null);
  const fieldRefs = useRef({});

  // Focus after render, so aria-invalid and the error text exist when a
  // screen reader announces the focused field.
  useEffect(() => {
    if (!focusTarget) return;
    fieldRefs.current[focusTarget]?.focus();
    setFocusTarget(null);
  }, [focusTarget]);

  const registerField = useCallback((id) => (element) => {
    fieldRefs.current[id] = element;
  }, []);

  const handleChange = useCallback(({ target: { id, value } }) => {
    setValues((previous) => ({ ...previous, [id]: value }));
    // Editing after a success makes that success stale.
    setStatus((previous) => (previous === 'success' ? 'idle' : previous));
    // A field already showing an error is re-checked as the user corrects it,
    // so stale errors disappear (or update) immediately.
    setErrors((previous) => {
      if (!previous[id]) return previous;
      const message = validateField(id, value);
      if (message === previous[id]) return previous;
      const { [id]: removed, ...rest } = previous;
      return message ? { ...rest, [id]: message } : rest;
    });
  }, []);

  const handleSubmit = useCallback((event) => {
    // Covers the button click and Enter in any field: no navigation, no
    // query string, no request.
    event.preventDefault();
    const nextErrors = validateAll(values);
    setErrors(nextErrors);
    const firstInvalid = firstInvalidField(nextErrors);
    if (firstInvalid) {
      setStatus('invalid');
      setFocusTarget(firstInvalid);
    } else {
      setStatus('success');
    }
  }, [values]);

  const handleReset = useCallback(() => {
    setValues(EMPTY_VALUES);
    setErrors({});
    setStatus('idle');
    setFocusTarget('fullName');
  }, []);

  return {
    values,
    errors,
    status,
    errorCount: Object.keys(errors).length,
    registerField,
    handleChange,
    handleSubmit,
    handleReset,
  };
}
