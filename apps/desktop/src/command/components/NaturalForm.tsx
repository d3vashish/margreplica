import { useEffect, useRef } from 'react';
import { useFocusStore } from '../stores/focusStore';
import { useModeStore } from '../stores/modeStore';

interface NaturalFormProps {
  children: React.ReactNode;
  onEnterAtEnd?: () => void;
  trapTab?: boolean;
}

export function NaturalForm({ children, onEnterAtEnd, trapTab = true }: NaturalFormProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const focusNext = useFocusStore((s) => s.focusNext);
  const focusPrev = useFocusStore((s) => s.focusPrev);
  const setMode = useModeStore((s) => s.setMode);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;

      // Tab moves focus explicitly
      if (e.key === 'Tab') {
        e.preventDefault();
        if (e.shiftKey) focusPrev();
        else focusNext();
        return;
      }

      if (e.key === 'Enter') {
        const tag = target.tagName;

        // Textarea: Enter = newline, Ctrl+Enter = move next
        if (tag === 'TEXTAREA') {
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            focusNext();
          }
          return;
        }

        // Input: Enter moves to next field (Marg behavior)
        const type = (target as HTMLInputElement).type;
        if (tag === 'INPUT' && type !== 'submit' && type !== 'button') {
          e.preventDefault();
          const sorted = Array.from(useFocusStore.getState().items.values())
            .filter((i) => !(i.el as HTMLInputElement).disabled)
            .sort((a, b) => a.order - b.order);
          const activeIdx = sorted.findIndex((i) => i.el === target);
          const isLast = activeIdx === sorted.length - 1;
          if (isLast && onEnterAtEnd) {
            onEnterAtEnd();
          } else {
            focusNext();
          }
          return;
        }
      }

      // Escape cancels edit, returns to NAVIGATE
      if (e.key === 'Escape') {
        setMode('NAVIGATE');
      }
    };

    container.addEventListener('keydown', handler);
    return () => container.removeEventListener('keydown', handler);
  }, [focusNext, focusPrev, setMode, onEnterAtEnd]);

  return (
    <div ref={containerRef} className="natural-form" tabIndex={-1}>
      {children}
    </div>
  );
}
