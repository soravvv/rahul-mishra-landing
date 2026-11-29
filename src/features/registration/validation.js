/**
 * Pure validation rules for the registration form (FORM_CONTRACT.txt).
 * No DOM, no React: easy to unit-test and reuse.
 */
import { FIELD_ORDER, SERVICE_OPTIONS } from '../../content/formFields';

export const MESSAGES = Object.freeze({
  fullNameRequired: 'Enter your full name.',
  fullNameLength: 'Use 2–60 characters for your name.',
  emailRequired: 'Enter your business email.',
  emailInvalid: 'Enter a valid email address.',
  companyRequired: 'Enter your company name.',
  companyLength: 'Use 2–80 characters for your company.',
  serviceRequired: 'Choose a service area.',
});

export const LIMITS = Object.freeze({
  fullName: { min: 2, max: 60 },
  company: { min: 2, max: 80 },
});

export const EMPTY_VALUES = Object.freeze({
  fullName: '', email: '', company: '', service: '',
});

/**
 * WHATWG "valid e-mail address" syntax (the rule `<input type="email">` uses),
 * tightened to require a dotted domain. It allows plus tags, mixed case and
 * subdomains, and rejects whitespace, a second "@" and empty domain labels.
 */
const LOCAL_PART = "[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+";
const DOMAIN_LABEL = '[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?';
const EMAIL_PATTERN = new RegExp(`^${LOCAL_PART}@${DOMAIN_LABEL}(?:\\.${DOMAIN_LABEL})+$`);

/** Length in Unicode code points, so "Zoë" counts as 3 and emoji as 1. */
const unicodeLength = (text) => Array.from(text).length;

function validateLength(value, { min, max }, requiredMessage, lengthMessage) {
  const trimmed = value.trim();
  if (trimmed === '') return requiredMessage;
  const length = unicodeLength(trimmed);
  return length < min || length > max ? lengthMessage : '';
}

export function isValidEmail(value) {
  return EMAIL_PATTERN.test(value);
}

const VALIDATORS = {
  fullName: (value) => validateLength(
    value,
    LIMITS.fullName,
    MESSAGES.fullNameRequired,
    MESSAGES.fullNameLength,
  ),
  email: (value) => {
    const trimmed = value.trim();
    if (trimmed === '') return MESSAGES.emailRequired;
    return isValidEmail(trimmed) ? '' : MESSAGES.emailInvalid;
  },
  company: (value) => validateLength(
    value,
    LIMITS.company,
    MESSAGES.companyRequired,
    MESSAGES.companyLength,
  ),
  service: (value) => (SERVICE_OPTIONS.includes(value) ? '' : MESSAGES.serviceRequired),
};

/** Returns the error message for one field, or '' when it is valid. */
export function validateField(id, value) {
  return VALIDATORS[id](value);
}

/** Returns an object holding only the fields that have errors. */
export function validateAll(values) {
  return FIELD_ORDER.reduce((errors, id) => {
    const message = validateField(id, values[id]);
    return message ? { ...errors, [id]: message } : errors;
  }, {});
}

export function firstInvalidField(errors) {
  return FIELD_ORDER.find((id) => Boolean(errors[id])) ?? null;
}
