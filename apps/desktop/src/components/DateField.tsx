import React, { useCallback } from 'react';

interface DateFieldProps {
  label?: string;
  value: string;
  onChange?: (value: string) => void;
  width?: number;
  id?: string;
  readOnly?: boolean;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}

export const DateField: React.FC<DateFieldProps> = ({
  label,
  value,
  onChange,
  width = 90,
  id,
  readOnly = false,
  onKeyDown,
}) => {
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      let v = e.target.value.replace(/[^0-9/]/g, '');

      // Auto-insert slashes for DD/MM/YYYY
      if (v.length === 2 && !v.includes('/')) {
        v = v + '/';
      } else if (v.length === 5 && v.indexOf('/', 3) === -1) {
        v = v + '/';
      }

      if (v.length <= 10) {
        onChange?.(v);
      }
    },
    [onChange]
  );

  return (
    <div
      className="marg-input-group"
      style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
    >
      {label && (
        <label
          htmlFor={id}
          style={{
            fontSize: 'var(--marg-font-size-sm)',
            color: 'var(--marg-blue-label)',
            fontWeight: 'bold',
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </label>
      )}
      <input
        id={id}
        type="text"
        value={value}
        onChange={handleChange}
        readOnly={readOnly}
        onKeyDown={onKeyDown}
        placeholder="DD/MM/YYYY"
        maxLength={10}
        style={{
          width,
          fontFamily: 'var(--marg-font-mono)',
          textAlign: 'center',
        }}
      />
    </div>
  );
};
