import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { MenuItem } from '../types/menu';

interface CascadingMenuProps {
  items: MenuItem[];
  position: { top: number; left: number };
  onAction: (action: string) => void;
  onClose: () => void;
  level?: number;
}

export const CascadingMenu: React.FC<CascadingMenuProps> = ({
  items,
  position,
  onAction,
  onClose,
  level = 0,
}) => {
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Filter to navigable items (non-separators)
  const navigableIndices = items
    .map((item, i) => (item.isSeparator ? -1 : i))
    .filter((i) => i >= 0);

  useEffect(() => {
    if (level === 0) {
      menuRef.current?.focus();
    }
  }, [level]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      e.stopPropagation();

      switch (e.key) {
        case 'ArrowDown': {
          e.preventDefault();
          const currentNav = navigableIndices.indexOf(selectedIndex);
          const nextNav = navigableIndices[currentNav + 1] ?? navigableIndices[0];
          setSelectedIndex(nextNav);
          setOpenSubmenu(null);
          break;
        }
        case 'ArrowUp': {
          e.preventDefault();
          const currentNav2 = navigableIndices.indexOf(selectedIndex);
          const prevNav =
            navigableIndices[currentNav2 - 1] ?? navigableIndices[navigableIndices.length - 1];
          setSelectedIndex(prevNav);
          setOpenSubmenu(null);
          break;
        }
        case 'ArrowRight': {
          e.preventDefault();
          const item = items[selectedIndex];
          if (item?.children?.length) {
            setOpenSubmenu(item.id);
          }
          break;
        }
        case 'ArrowLeft':
          e.preventDefault();
          if (level > 0) {
            onClose();
          }
          break;
        case 'Enter': {
          e.preventDefault();
          const selectedItem = items[selectedIndex];
          if (!selectedItem) break;
          if (selectedItem.children?.length) {
            setOpenSubmenu(selectedItem.id);
          } else if (selectedItem.action) {
            onAction(selectedItem.action);
          }
          break;
        }
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
        default: {
          // First-letter matching
          const letter = e.key.toLowerCase();
          if (letter.length === 1 && /[a-z]/.test(letter)) {
            const matchIndex = items.findIndex(
              (item, i) =>
                !item.isSeparator &&
                item.label.toLowerCase().startsWith(letter) &&
                i > selectedIndex
            );
            const fallback = items.findIndex(
              (item) => !item.isSeparator && item.label.toLowerCase().startsWith(letter)
            );
            const found = matchIndex >= 0 ? matchIndex : fallback;
            if (found >= 0) {
              setSelectedIndex(found);
            }
          }
          break;
        }
      }
    },
    [selectedIndex, items, navigableIndices, onAction, onClose, level]
  );

  return (
    <div
      className="marg-menu-panel"
      ref={menuRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      style={{
        top: position.top,
        left: position.left,
        outline: 'none',
      }}
    >
      {items.map((item, i) => {
        if (item.isSeparator) {
          return <div key={item.id} className="marg-menu-separator" />;
        }

        const isSelected = i === selectedIndex;
        const hasChildren = item.children && item.children.length > 0;

        return (
          <div
            key={item.id}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            className={`marg-menu-item ${isSelected ? 'selected' : ''} ${item.isBold ? 'bold' : ''} ${hasChildren ? 'marg-menu-submenu-arrow' : ''}`}
            onMouseEnter={() => {
              setSelectedIndex(i);
              if (hasChildren) {
                setOpenSubmenu(item.id);
              } else {
                setOpenSubmenu(null);
              }
            }}
            onClick={() => {
              if (hasChildren) {
                setOpenSubmenu(item.id);
              } else if (item.action) {
                onAction(item.action);
              }
            }}
          >
            <span>{item.label}</span>
            {item.shortcut && <span className="marg-menu-shortcut">{item.shortcut}</span>}

            {/* Submenu */}
            {hasChildren && openSubmenu === item.id && itemRefs.current[i] && (
              <CascadingMenu
                items={item.children!}
                position={{
                  top: 0,
                  left: itemRefs.current[i]!.offsetWidth - 4,
                }}
                onAction={onAction}
                onClose={() => setOpenSubmenu(null)}
                level={level + 1}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};
