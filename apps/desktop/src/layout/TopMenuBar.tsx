import React, { useCallback, useRef } from 'react';
import type { MenuBarItem } from '../types/menu';

interface TopMenuBarProps {
  items: MenuBarItem[];
  activeMenuId: string | null;
  onMenuClick: (menuId: string) => void;
}

export const TopMenuBar: React.FC<TopMenuBarProps> = ({
  items,
  activeMenuId,
  onMenuClick,
}) => {
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent, index: number) => {
      const currentIndex = index
      switch (e.key) {
        case 'ArrowRight': {
          e.preventDefault()
          const next = (currentIndex + 1) % items.length
          itemRefs.current[next]?.focus()
          if (activeMenuId) onMenuClick(items[next].id)
          break
        }
        case 'ArrowLeft': {
          e.preventDefault()
          const prev = (currentIndex - 1 + items.length) % items.length
          itemRefs.current[prev]?.focus()
          if (activeMenuId) onMenuClick(items[prev].id)
          break
        }
        case 'ArrowDown':
        case 'Enter': {
          e.preventDefault()
          onMenuClick(items[currentIndex].id)
          break
        }
        case 'Escape': {
          e.preventDefault()
          ;(e.currentTarget as HTMLElement)?.blur()
          break
        }
      }
    },
    [items, activeMenuId, onMenuClick]
  )

  return (
    <div
      role="menubar"
      style={{
        height: 'var(--marg-menu-bar-height)',
        background: '#ece9d8',
        borderBottom: '1px solid var(--marg-border-light)',
        display: 'flex',
        alignItems: 'stretch',
        flexShrink: 0,
        userSelect: 'none',
      }}
    >
      {items.map((item, i) => {
        const isActive = activeMenuId === item.id;
        return (
          <div
            key={item.id}
            ref={(el) => { itemRefs.current[i] = el }}
            role="menuitem"
            tabIndex={-1}
            onClick={() => onMenuClick(item.id)}
            onMouseEnter={() => {
              if (activeMenuId !== null) {
                onMenuClick(item.id);
              }
            }}
            onKeyDown={(e) => handleKeyDown(e, i)}
            style={{
              padding: '0 10px',
              display: 'flex',
              alignItems: 'center',
              fontSize: 'var(--marg-font-size-sm)',
              cursor: 'default',
              background: isActive ? 'var(--marg-blue-menu)' : 'transparent',
              color: isActive ? 'var(--marg-active-text)' : 'var(--marg-text)',
              position: 'relative',
              outline: 'none',
            }}
          >
            {item.label.split('').map((char, ci) => (
              <span
                key={ci}
                style={{
                  textDecoration: ci === item.underlineIndex ? 'underline' : 'none',
                }}
              >
                {char}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
};
