import React, { useState, useCallback, useMemo } from 'react';
import { WorkAreaScreenFrame } from '../layout/WorkAreaScreenFrame';
import { useFormScreen } from '../command/hooks/useFormScreen';

interface MasterListLayoutProps {
  title: string;
  appLabel: string;
  onClose: () => void;
  onAdd: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  renderList: (searchTerm: string, selectedIndex: number) => React.ReactNode;
  visibleCount: number;
  onSearchChange?: (term: string) => void;
}

export const MasterListLayout: React.FC<MasterListLayoutProps> = ({
  title,
  appLabel,
  onClose,
  onAdd,
  onEdit,
  onDelete,
  renderList,
  visibleCount,
  onSearchChange,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const handleAdd = useCallback(() => onAdd(), [onAdd]);
  const handleEdit = useCallback(() => {
    if (visibleCount > 0) onEdit(String(selectedIndex));
  }, [visibleCount, selectedIndex, onEdit]);
  const handleDelete = useCallback(() => {
    if (visibleCount > 0) onDelete(String(selectedIndex));
  }, [visibleCount, selectedIndex, onDelete]);
  const handleNext = useCallback(() => setSelectedIndex((i) => Math.min(i + 1, visibleCount)), [visibleCount]);
  const handlePrev = useCallback(() => setSelectedIndex((i) => Math.max(i - 1, 0)), []);
  const handleEnter = useCallback(() => {
    if (selectedIndex < visibleCount) handleEdit();
    else onAdd();
  }, [selectedIndex, visibleCount, handleEdit, onAdd]);

  useFormScreen({
    scope: 'list',
    mode: 'NAVIGATE',
    commands: useMemo(() => [
      { id: 'list.add', label: 'Add New', shortcut: 'F2', scope: 'list', allowInInput: true, action: handleAdd },
      { id: 'list.edit', label: 'Modify', shortcut: 'F3', scope: 'list', allowInInput: true, action: handleEdit },
      { id: 'list.delete', label: 'Delete', shortcut: 'F4', scope: 'list', allowInInput: true, action: handleDelete },
      { id: 'list.enter', label: 'Edit', shortcut: 'Enter', scope: 'list', allowInInput: true, action: handleEnter },
      { id: 'list.next', label: 'Next Item', shortcut: 'ArrowDown', scope: 'list', allowInInput: true, action: handleNext },
      { id: 'list.prev', label: 'Previous Item', shortcut: 'ArrowUp', scope: 'list', allowInInput: true, action: handlePrev },
      { id: 'list.close', label: 'Close', shortcut: 'Escape', scope: 'list', allowInInput: true, action: onClose },
      { id: 'list.close-f12', label: 'Close', shortcut: 'F12', scope: 'list', allowInInput: true, action: onClose },
    ], [handleAdd, handleEdit, handleDelete, handleEnter, handleNext, handlePrev, onClose]),
  });

  return (
    <WorkAreaScreenFrame title={title} appLabel={appLabel} onClose={onClose}>
      <div
        style={{
          display: 'flex',
          padding: '6px 8px',
          background: '#f0ede4',
          borderBottom: '1px solid var(--marg-divider)',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <span style={{ fontSize: 'var(--marg-font-size-sm)', fontWeight: 'bold' }}>
          Search:
        </span>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            onSearchChange?.(e.target.value);
          }}
          className="marg-input mono"
          style={{ width: 300 }}
          autoFocus
        />
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={onAdd} title="F2 - Add New" style={{ padding: '2px 8px' }}>
            New (F2)
          </button>
          <button onClick={handleEdit} title="F3 - Modify" style={{ padding: '2px 8px' }} disabled={visibleCount === 0}>
            Edit (F3)
          </button>
          <button onClick={handleDelete} title="F4 - Delete" style={{ padding: '2px 8px' }} disabled={visibleCount === 0}>
            Del (F4)
          </button>
        </div>
      </div>
      
      <div style={{ flex: 1, overflow: 'auto' }}>
        {renderList(searchTerm, selectedIndex)}
      </div>

      <div
        style={{
          padding: '2px 8px',
          background: '#d4d0c8',
          fontSize: 'var(--marg-font-size-xs)',
          borderTop: '1px solid var(--marg-border-light)',
          display: 'flex',
          gap: 16,
          color: 'var(--marg-text-muted)',
        }}
      >
        <span><strong>F2</strong>-New</span>
        <span><strong>F3</strong>-Modify</span>
        <span><strong>F4</strong>-Delete</span>
        <span><strong>Enter</strong>-Select</span>
        <span><strong>↑↓</strong>-Navigate</span>
        <span><strong>Esc/F12</strong>-Close</span>
      </div>
    </WorkAreaScreenFrame>
  );
};
