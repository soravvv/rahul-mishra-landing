/**
 * Registration field definitions, mirroring FORM_FIELDS_AND_FIXTURES.json.
 * The fixtures in that file are test data only and are never pre-filled.
 */
export const SERVICE_OPTIONS = Object.freeze([
  'Process review',
  'Operations planning',
  'Team workshops',
]);

export const FIELDS = Object.freeze([
  {
    id: 'fullName',
    label: 'Full name',
    type: 'text',
    autoComplete: 'name',
    placeholder: 'Your full name',
  },
  {
    id: 'email',
    label: 'Business email',
    type: 'email',
    autoComplete: 'email',
    placeholder: 'you@company.com',
  },
  {
    id: 'company',
    label: 'Company',
    type: 'text',
    autoComplete: 'organization',
    placeholder: 'Company name',
  },
  {
    id: 'service',
    label: 'Service area',
    type: 'select',
    emptyOption: 'Choose a service',
    options: SERVICE_OPTIONS,
  },
]);

/** Order used to pick the first invalid field to focus. */
export const FIELD_ORDER = Object.freeze(FIELDS.map((field) => field.id));
