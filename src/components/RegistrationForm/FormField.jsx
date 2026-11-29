import styles from './RegistrationForm.module.css';

/**
 * One labelled control with its inline error.
 * The error is linked through aria-describedby and flagged with aria-invalid.
 * React renders all values as text, so markup-like input is never parsed.
 *
 * @param {{
 *   field: {
 *     id: string, label: string, type: string, autoComplete?: string,
 *     placeholder?: string, emptyOption?: string, options?: readonly string[],
 *   },
 *   value: string,
 *   error?: string,
 *   onChange: (event: import('react').ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void,
 *   inputRef: (element: HTMLElement | null) => void,
 * }} props
 */
export default function FormField({
  field, value, error = '', onChange, inputRef,
}) {
  const errorId = `${field.id}-error`;
  const controlProps = {
    id: field.id,
    ref: inputRef,
    value,
    onChange,
    required: true,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? errorId : undefined,
    className: styles.control,
  };

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={field.id}>{field.label}</label>
      {field.type === 'select' ? (
        // eslint-disable-next-line react/jsx-props-no-spreading -- shared, explicit control props
        <select {...controlProps}>
          <option value="">{field.emptyOption}</option>
          {field.options.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      ) : (
        <input
          // eslint-disable-next-line react/jsx-props-no-spreading -- shared, explicit control props
          {...controlProps}
          type={field.type}
          autoComplete={field.autoComplete}
          placeholder={field.placeholder}
          spellCheck={field.type === 'email' ? false : undefined}
        />
      )}
      {error ? (
        <p id={errorId} className={styles.error}>{error}</p>
      ) : null}
    </div>
  );
}
