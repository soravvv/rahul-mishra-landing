import {
  afterEach, beforeEach, describe, expect, it, vi,
} from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RegistrationForm from './RegistrationForm';
import content from '../../content/pageContent.json';
import fixtureFile from '../../test/fixtures/formFieldsAndFixtures.json';
import { MESSAGES } from '../../features/registration/validation';

const { valid } = fixtureFile.fixtures;
const SUCCESS = 'Your details passed the on-page checks. Nothing has been sent.';

function setup() {
  const user = userEvent.setup();
  render(<RegistrationForm content={content.registration} />);
  const field = {
    fullName: screen.getByLabelText('Full name'),
    email: screen.getByLabelText('Business email'),
    company: screen.getByLabelText('Company'),
    service: screen.getByLabelText('Service area'),
  };
  const submit = screen.getByRole('button', { name: 'Review registration' });
  const clear = screen.getByRole('button', { name: 'Clear form' });
  const status = screen.getByRole('status');
  const fillValid = async () => {
    await user.type(field.fullName, valid.fullName);
    await user.type(field.email, valid.email);
    await user.type(field.company, valid.company);
    await user.selectOptions(field.service, valid.service);
  };
  return {
    user, field, submit, clear, status, fillValid,
  };
}

describe('RegistrationForm', () => {
  let fetchSpy;
  let consoleSpy;

  beforeEach(() => {
    fetchSpy = vi.spyOn(globalThis, 'fetch');
    consoleSpy = vi.spyOn(console, 'error');
  });

  afterEach(() => {
    // R07/R11: no React warnings and no network traffic in any scenario.
    expect(consoleSpy).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
    vi.restoreAllMocks();
  });

  it('renders the supplied copy, four labelled required controls and no prefilled values', () => {
    const { field, status } = setup();
    expect(screen.getByRole('heading', { level: 2, name: 'Register your interest.' })).toBeInTheDocument();
    expect(screen.getByText(content.registration.note)).toBeInTheDocument();
    Object.values(field).forEach((control) => {
      expect(control).toHaveValue('');
      expect(control).toBeRequired();
      expect(control).not.toHaveAttribute('name');
    });
    expect(field.email).toHaveAttribute('type', 'email');
    expect(within(field.service).getAllByRole('option').map((o) => o.textContent))
      .toEqual(['Choose a service', 'Process review', 'Operations planning', 'Team workshops']);
    expect(status).toBeEmptyDOMElement();
  });

  it('blocks an empty submit, shows linked errors and focuses the first invalid field', async () => {
    const {
      user, field, submit, status,
    } = setup();
    await user.click(submit);

    expect(field.fullName).toHaveFocus();
    expect(status).toHaveTextContent('Check 4 fields and try again.');
    [
      [field.fullName, MESSAGES.fullNameRequired],
      [field.email, MESSAGES.emailRequired],
      [field.company, MESSAGES.companyRequired],
      [field.service, MESSAGES.serviceRequired],
    ].forEach(([control, message]) => {
      expect(control).toHaveAttribute('aria-invalid', 'true');
      expect(control).toHaveAccessibleDescription(message);
    });
  });

  it('focuses the first invalid field in order, not the first field', async () => {
    const { user, field, submit } = setup();
    await user.type(field.fullName, valid.fullName);
    await user.type(field.email, 'alex@example');
    await user.click(submit);
    expect(field.email).toHaveFocus();
    expect(field.email).toHaveAccessibleDescription(MESSAGES.emailInvalid);
    expect(field.fullName).not.toHaveAttribute('aria-invalid');
  });

  it('uses the same guarded handler for Enter', async () => {
    const { user, field, status } = setup();
    await user.type(field.fullName, '   {Enter}');
    expect(field.fullName).toHaveAccessibleDescription(MESSAGES.fullNameRequired);
    expect(status).toHaveTextContent('Check 4 fields');
    expect(window.location.search).toBe('');
  });

  it('removes a stale error as soon as the field is corrected, keeping other values', async () => {
    const {
      user, field, submit, status,
    } = setup();
    await user.type(field.company, 'O');
    await user.click(submit);
    expect(field.company).toHaveAccessibleDescription(MESSAGES.companyLength);

    await user.type(field.company, 'rion Works');
    expect(field.company).not.toHaveAttribute('aria-invalid');
    expect(field.company).toHaveAccessibleDescription('');
    expect(field.company).toHaveValue('Orion Works');

    await user.type(field.fullName, valid.fullName);
    await user.type(field.email, valid.email);
    await user.selectOptions(field.service, valid.service);
    await user.click(submit);
    expect(status).toHaveTextContent(SUCCESS);
  });

  it('shows the exact success text for the valid fixture and clears it on edit', async () => {
    const {
      user, field, submit, status, fillValid,
    } = setup();
    await fillValid();
    await user.click(submit);
    expect(status).toHaveTextContent(SUCCESS);
    expect(status.textContent).toBe(SUCCESS);

    await user.type(field.company, ' Ltd');
    expect(status).toBeEmptyDOMElement();
  });

  it('Clear form resets values, errors and status without a reload', async () => {
    const {
      user, field, submit, clear, status, fillValid,
    } = setup();
    await user.type(field.email, 'alex@');
    await user.click(submit);
    expect(field.fullName).toHaveAttribute('aria-invalid', 'true');

    await user.click(clear);
    Object.values(field).forEach((control) => {
      expect(control).toHaveValue('');
      expect(control).not.toHaveAttribute('aria-invalid');
    });
    expect(status).toBeEmptyDOMElement();
    expect(field.fullName).toHaveFocus();

    await fillValid();
    await user.click(submit);
    await user.click(clear);
    expect(status).toBeEmptyDOMElement();
  });

  it('renders markup-like input as plain text and stores nothing', async () => {
    const { user, field, submit } = setup();
    const markup = '<img src=x onerror=alert(1)>';
    await user.type(field.fullName, markup);
    await user.click(submit);
    expect(field.fullName).toHaveValue(markup);
    expect(document.querySelector('img[src="x"]')).toBeNull();
    expect(window.localStorage).toHaveLength(0);
    expect(window.sessionStorage).toHaveLength(0);
    expect(document.cookie).toBe('');
  });
});
