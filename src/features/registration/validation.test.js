import { describe, expect, it } from 'vitest';
import fixtureFile from '../../test/fixtures/formFieldsAndFixtures.json';
import { FIELDS, SERVICE_OPTIONS } from '../../content/formFields';
import {
  EMPTY_VALUES, MESSAGES, firstInvalidField, isValidEmail, validateAll, validateField,
} from './validation';

const { fixtures } = fixtureFile;

describe('field definitions', () => {
  it('match the supplied field contract', () => {
    expect(FIELDS.map(({ id, label, type }) => ({ id, label, type })))
      .toEqual(fixtureFile.fields.map(({ id, label, type }) => ({ id, label, type })));
    expect(SERVICE_OPTIONS).toEqual(fixtureFile.fields[3].options);
  });
});

describe('validateAll', () => {
  it('accepts the valid fixture', () => {
    expect(validateAll(fixtures.valid)).toEqual({});
  });

  it('reports every empty field in contract order', () => {
    const errors = validateAll(EMPTY_VALUES);
    expect(errors).toEqual({
      fullName: MESSAGES.fullNameRequired,
      email: MESSAGES.emailRequired,
      company: MESSAGES.companyRequired,
      service: MESSAGES.serviceRequired,
    });
    expect(firstInvalidField(errors)).toBe('fullName');
  });

  it('treats whitespace-only text as empty', () => {
    const ws = fixtures.whitespaceOnly;
    expect(validateAll({
      ...fixtures.valid, fullName: ws, email: ws, company: ws,
    })).toEqual({
      fullName: MESSAGES.fullNameRequired,
      email: MESSAGES.emailRequired,
      company: MESSAGES.companyRequired,
    });
  });
});

describe('fullName', () => {
  it.each([
    ['A', MESSAGES.fullNameLength],
    ['Al', ''],
    ['  Al  ', ''],
    ['x'.repeat(60), ''],
    ['x'.repeat(61), MESSAGES.fullNameLength],
    [fixtures.unicodeName, ''],
    ['Zoë', ''],
    ['<b>Alex</b>', ''],
  ])('%j → %j', (value, expected) => {
    expect(validateField('fullName', value)).toBe(expected);
  });

  it('counts Unicode code points, not UTF-16 units', () => {
    expect(validateField('fullName', '😀')).toBe(MESSAGES.fullNameLength);
    expect(validateField('fullName', '😀'.repeat(60))).toBe('');
  });
});

describe('company', () => {
  it.each([
    ['O', MESSAGES.companyLength],
    ['Or', ''],
    ['x'.repeat(80), ''],
    ['x'.repeat(81), MESSAGES.companyLength],
    [` ${'x'.repeat(80)} `, ''],
  ])('%j → %j', (value, expected) => {
    expect(validateField('company', value)).toBe(expected);
  });
});

describe('email', () => {
  it.each(fixtures.invalidEmails)('rejects fixture %j', (value) => {
    expect(validateField('email', value)).toBe(MESSAGES.emailInvalid);
  });

  it.each([
    'alex+review@example.com',
    'Alex.Rao@Example.COM',
    'a@mail.eu.example.co.in',
    '  alex@example.com  ',
  ])('accepts %j', (value) => {
    expect(validateField('email', value)).toBe('');
  });

  it.each([
    'alex@@example.com',
    'alex@exa mple.com',
    'alex@example..com',
    'alex@.example.com',
    'alex@example.com.',
    '@example.com',
    'alex@-example.com',
  ])('rejects %j', (value) => {
    expect(isValidEmail(value)).toBe(false);
  });
});

describe('service', () => {
  it('requires one of the three supplied options', () => {
    expect(validateField('service', '')).toBe(MESSAGES.serviceRequired);
    expect(validateField('service', 'Other')).toBe(MESSAGES.serviceRequired);
    SERVICE_OPTIONS.forEach((option) => {
      expect(validateField('service', option)).toBe('');
    });
  });
});
