import React, { useCallback, useEffect, useRef, useState } from 'react';

export interface LetterMenuItem {
  letter: string;
  label: string;
  action: string;
  isDivider?: boolean;
}

interface LetterMenuProps {
  title: string;
  items: LetterMenuItem[];
  onSelect: (item: LetterMenuItem) => void;
  onClose: () => void;
}

export const LetterMenu: React.FC<LetterMenuProps> = ({
  title,
  items,
  onSelect,
  onClose,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    containerRef.current?.focus();
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      // Letter hotkey jump
      const pressedLetter = e.key.toUpperCase();
      const letterIndex = items.findIndex(
        (item) => item.letter.toUpperCase() === pressedLetter && !item.isDivider
      );

      if (letterIndex !== -1) {
        e.preventDefault();
        setSelectedIndex(letterIndex);
        onSelect(items[letterIndex]);
        return;
      }

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex((prev) => {
            let next = prev + 1;
            while (next < items.length && items[next].isDivider) next++;
            return next < items.length ? next : prev;
          });
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex((prev) => {
            let next = prev - 1;
            while (next >= 0 && items[next].isDivider) next--;
            return next >= 0 ? next : prev;
          });
          break;
        case 'Enter':
          e.preventDefault();
          if (items[selectedIndex] && !items[selectedIndex].isDivider) {
            onSelect(items[selectedIndex]);
          }
          break;
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
      }
    },
    [items, selectedIndex, onSelect, onClose]
  );

  return (
    <div
      className="marg-letter-menu"
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      style={{ outline: 'none' }}
    >
      <div className="marg-title-band" style={{ marginBottom: 1 }}>
        {title}
      </div>
      {items.map((item, i) => {
        if (item.isDivider) {
          return <div key={`div-${i}`} className="marg-letter-divider" />;
        }
        return (
          <div
            key={item.letter}
            className={`marg-letter-item ${i === selectedIndex ? 'selected' : ''}`}
            onClick={() => {
              setSelectedIndex(i);
              onSelect(item);
            }}
          >
            <span className="marg-letter-key">{item.letter}</span>
            <span>{item.label}</span>
          </div>
        );
      })}
    </div>
  );
};
