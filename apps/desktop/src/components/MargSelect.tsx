import React from 'react';

interface MargSelectProps {
  label?: string;
  value: string;
  onChange?: (value: string) => void;
  options: { label: string; value: string }[] | string[];
  width?: number | string;
  labelWidth?: number | string;
  id?: string;
  className?: string;
  onKeyDown?: (e: React.KeyboardEvent<HTMLSelectElement>) => void;
}

export const MargSelect: React.FC<MargSelectProps> = ({
  label,
  value,
  onChange,
  options,
  width = 150,
  labelWidth,
  id,
  className = '',
  onKeyDown,
}) => {
  const isStringArray = options.length > 0 && typeof options[0] === 'string';
  const cleanLabel = label?.replace(/:$/, '').trim();

  return (
    <div
      className={`marg-input-group ${className}`}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
    >
      {cleanLabel && (
        <label
          htmlFor={id}
          style={{
            fontSize: 'var(--marg-font-size-sm)',
            fontFamily: 'var(--marg-font-mono)',
            color: 'var(--marg-text)',
            whiteSpace: 'nowrap',
            width: labelWidth,
            display: labelWidth ? 'flex' : 'inline-block',
            justifyContent: 'space-between',
            textTransform: 'uppercase',
          }}
        >
          <span>{cleanLabel}</span>
          <span>:</span>
        </label>
      )}
      <select
        id={id}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        onKeyDown={onKeyDown}
        style={{
          width,
          fontFamily: 'var(--marg-font-ui)',
          height: 'var(--marg-input-height)',
          border: '1px solid var(--marg-border)',
          background: 'var(--marg-bg-input)',
          fontSize: 'var(--marg-font-size-sm)',
          padding: '0 4px',
          outline: 'none',
        }}
        onFocus={(e) => {
          e.target.style.background = 'var(--marg-input-focus)';
        }}
        onBlur={(e) => {
          e.target.style.background = 'var(--marg-bg-input)';
        }}
      >
        {isStringArray
          ? (options as string[]).map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))
          : (options as { label: string; value: string }[]).map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
      </select>
    </div>
  );
};

