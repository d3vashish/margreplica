import React, { useCallback, useEffect, useRef, useState } from 'react';

interface SaveDialogProps {
  onSave: () => void;
  onPrint: () => void;
  onNo: () => void;
  onExit: () => void;
  message?: string;
}

const BUTTONS = ['Save', 'Print', 'No', 'Exit'] as const;
type ButtonLabel = (typeof BUTTONS)[number];

export const SaveDialog: React.FC<SaveDialogProps> = ({
  onSave,
  onPrint,
  onNo,
  onExit,
  message = 'Do you want to save changes?',
}) => {
  const [focusedIndex, setFocusedIndex] = useState(0);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dialogRef = useRef<HTMLDivElement>(null);

  const actions: Record<ButtonLabel, () => void> = {
    Save: onSave,
    Print: onPrint,
    No: onNo,
    Exit: onExit,
  };

  useEffect(() => {
    buttonRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    buttonRefs.current[focusedIndex]?.focus();
  }, [focusedIndex]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          setFocusedIndex((prev) => (prev - 1 + BUTTONS.length) % BUTTONS.length);
          break;
        case 'ArrowRight':
        case 'ArrowDown':
        case 'Tab':
          e.preventDefault();
          setFocusedIndex((prev) => (prev + 1) % BUTTONS.length);
          break;
        case 'Enter':
        case ' ':
          e.preventDefault();
          actions[BUTTONS[focusedIndex]]();
          break;
        case 'Escape':
          e.preventDefault();
          onExit();
          break;
      }
    },
    [focusedIndex, actions, onExit]
  );

  // Focus trap
  useEffect(() => {
    const handleFocusOut = (e: FocusEvent) => {
      if (dialogRef.current && !dialogRef.current.contains(e.relatedTarget as Node)) {
        buttonRefs.current[focusedIndex]?.focus();
      }
    };
    const el = dialogRef.current;
    el?.addEventListener('focusout', handleFocusOut);
    return () => el?.removeEventListener('focusout', handleFocusOut);
  }, [focusedIndex]);

  return (
    <div className="marg-dialog-overlay">
      <div
        className="marg-dialog"
        ref={dialogRef}
        onKeyDown={handleKeyDown}
        role="dialog"
        aria-modal="true"
        aria-label="Save Dialog"
      >
        <div
          style={{
            textAlign: 'center',
            marginBottom: '16px',
            fontSize: 'var(--marg-font-size-md)',
            fontWeight: 'bold',
          }}
        >
          {message}
        </div>
        <div className="marg-dialog-buttons">
          {BUTTONS.map((label, i) => (
            <button
              key={label}
              ref={(el) => {
                buttonRefs.current[i] = el;
              }}
              onClick={() => actions[label]()}
              style={{
                outline: i === focusedIndex ? '1px dotted white' : 'none',
                outlineOffset: '-3px',
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
