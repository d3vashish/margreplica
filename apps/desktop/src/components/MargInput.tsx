import React from 'react';

interface MargInputProps {
  label?: string;
  value: string;
  onChange?: (value: string) => void;
  width?: number | string;
  labelWidth?: number | string;
  mono?: boolean;
  readOnly?: boolean;
  align?: 'left' | 'right' | 'center';
  id?: string;
  className?: string;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}

export const MargInput: React.FC<MargInputProps> = ({
  label,
  value,
  onChange,
  width = 150,
  labelWidth,
  mono = false,
  readOnly = false,
  align = 'left',
  id,
  className = '',
  onKeyDown,
}) => {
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
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        readOnly={readOnly}
        onKeyDown={onKeyDown}
        style={{
          width,
          fontFamily: mono ? 'var(--marg-font-mono)' : 'var(--marg-font-ui)',
          textAlign: align,
          height: 'var(--marg-input-height)',
          border: '1px solid var(--marg-border)',
          background: readOnly ? 'transparent' : 'var(--marg-bg-input)',
          fontSize: 'var(--marg-font-size-sm)',
          padding: '0 4px',
          outline: 'none',
        }}
        onFocus={(e) => {
          e.target.style.background = 'var(--marg-input-focus)';
        }}
        onBlur={(e) => {
          e.target.style.background = readOnly ? 'transparent' : 'var(--marg-bg-input)';
        }}
      />
    </div>
  );
};

