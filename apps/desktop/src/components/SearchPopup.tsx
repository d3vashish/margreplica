import React, { useCallback, useEffect, useRef, useState } from 'react';

export interface SearchPopupItem {
  id: string;
  name: string;
  code?: string;
  extra?: string;
}

interface SearchPopupProps {
  title: string;
  items: SearchPopupItem[];
  onSelect: (item: SearchPopupItem) => void;
  onClose: () => void;
  width?: number;
}

export const SearchPopup: React.FC<SearchPopupProps> = ({
  title,
  items,
  onSelect,
  onClose,
  width = 450,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = items.filter((item) => {
    const q = query.toLowerCase();
    return (
      item.name.toLowerCase().includes(q) ||
      (item.code && item.code.toLowerCase().includes(q))
    );
  });

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex((prev) => Math.min(prev + 1, filtered.length - 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex((prev) => Math.max(prev - 1, 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (filtered[selectedIndex]) {
            onSelect(filtered[selectedIndex]);
          }
          break;
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
      }
    },
    [filtered, selectedIndex, onSelect, onClose]
  );

  return (
    <div className="marg-popup" style={{ width, top: '20%', left: `calc(50% - ${width / 2}px)` }} onKeyDown={handleKeyDown}>
      <div className="marg-popup-header">{title}</div>
      <div className="marg-popup-search">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type to search..."
          style={{ width: '100%' }}
        />
      </div>
      <div className="marg-popup-list">
        {filtered.length === 0 ? (
          <div style={{ padding: '8px', color: 'var(--marg-text-muted)', fontSize: 'var(--marg-font-size-sm)' }}>
            No results found
          </div>
        ) : (
          filtered.map((item, i) => (
            <div
              key={item.id}
              className={`marg-popup-item ${i === selectedIndex ? 'selected' : ''}`}
              onClick={() => onSelect(item)}
              onMouseEnter={() => setSelectedIndex(i)}
            >
              <span style={{ flex: 1 }}>{item.name}</span>
              {item.code && (
                <span style={{ marginLeft: 12, fontSize: 'var(--marg-font-size-xs)', opacity: 0.7 }}>
                  {item.code}
                </span>
              )}
              {item.extra && (
                <span style={{ marginLeft: 12, fontSize: 'var(--marg-font-size-xs)', opacity: 0.6 }}>
                  {item.extra}
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
