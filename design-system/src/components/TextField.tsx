import { useId, type HTMLInputTypeAttribute } from 'react';

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** 保存済みの値。渡すと、違いがある間「未保存」を示す */
  saved?: string;
  required?: boolean;
  hint?: string;
  /** 何を直せばよいかを書く */
  error?: string | undefined;
  type?: HTMLInputTypeAttribute;
  multiline?: boolean;
  name?: string;
  autoComplete?: string;
}

/** 属性ひとつ（書くため） */
export function TextField({
  label,
  value,
  onChange,
  saved,
  required = false,
  hint,
  error,
  type = 'text',
  multiline = false,
  name,
  autoComplete,
}: TextFieldProps) {
  const id = useId();
  const isDraft = saved !== undefined && saved !== value;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  const shared = {
    id,
    name,
    value,
    required,
    autoComplete,
    className: 'br-input',
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy || undefined,
  };

  return (
    <div className="br-textfield" data-draft={isDraft || undefined}>
      <div className="br-label-row">
        <label htmlFor={id}>{label}</label>
        {required && <span className="br-required">必須</span>}
        {isDraft && <span className="br-value-mark">未保存</span>}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="br-hint">
          {hint}
        </p>
      )}
      {multiline ? (
        <textarea {...shared} rows={4} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input {...shared} type={type} onChange={(e) => onChange(e.target.value)} />
      )}
      {error && (
        <p id={`${id}-error`} className="br-error">
          {error}
        </p>
      )}
    </div>
  );
}
