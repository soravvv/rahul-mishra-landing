import FormField from './FormField';
import useRegistrationForm from '../../features/registration/useRegistrationForm';
import { FIELDS } from '../../content/formFields';
import styles from './RegistrationForm.module.css';
import shared from '../../styles/shared.module.css';

function statusText(status, errorCount, successMessage) {
  if (status === 'success') return successMessage;
  if (status === 'invalid') {
    return errorCount === 1
      ? 'Check 1 field and try again.'
      : `Check ${errorCount} fields and try again.`;
  }
  return '';
}

/**
 * Registration section: copy on the left, controlled form on the right (>= 1024px).
 * Checks run on this page only. The form has no action and no name attributes,
 * and the submit handler always prevents navigation, so values never reach a
 * URL, the network or storage.
 *
 * @param {{ content: {
 *   heading: string, intro: string, button: string, clearButton: string,
 *   note: string, success: string,
 * } }} props
 */
export default function RegistrationForm({ content }) {
  const {
    values, errors, status, errorCount, registerField, handleChange, handleSubmit, handleReset,
  } = useRegistrationForm();
  const message = statusText(status, errorCount, content.success);

  return (
    <section id="register" className={shared.section} aria-labelledby="register-heading">
      <div className={`container ${styles.layout}`}>
        <div className={styles.copy}>
          <h2 id="register-heading" className={shared.heading}>{content.heading}</h2>
          <p className={shared.lead}>{content.intro}</p>
          <p id="register-note" className={styles.note}>{content.note}</p>
        </div>
        <form
          className={styles.form}
          noValidate
          aria-labelledby="register-heading"
          aria-describedby="register-note"
          onSubmit={handleSubmit}
        >
          {FIELDS.map((field) => (
            <FormField
              key={field.id}
              field={field}
              value={values[field.id]}
              error={errors[field.id]}
              onChange={handleChange}
              inputRef={registerField(field.id)}
            />
          ))}
          <div className={styles.actions}>
            <button type="submit" className={shared.buttonPrimary}>{content.button}</button>
            <button type="button" className={styles.clear} onClick={handleReset}>
              {content.clearButton}
            </button>
          </div>
          <p
            className={styles.status}
            data-status={status}
            role="status"
            aria-live="polite"
          >
            {message}
          </p>
        </form>
      </div>
    </section>
  );
}
