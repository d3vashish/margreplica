import React, { useState, useCallback, useMemo } from 'react';
import { WorkAreaScreenFrame } from '../../layout/WorkAreaScreenFrame';
import { MargInput } from '../../components/MargInput';
import { MargTable } from '../../components/MargTable';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useDialog } from '../../command/hooks/useDialog';
import { useCommand } from '../../command/hooks/useCommand';
import { useRegisterField } from '../../command/hooks/useRegisterField';
import { NaturalForm } from '../../command/components/NaturalForm';
import { FocusScope } from '../../command/components/FocusScope';
import type { TableColumn, TableRow } from '../../types/table';

interface UserRecord {
  id: number;
  username: string;
  fullName: string;
  password: string;
  role: 'Admin' | 'User' | 'Viewer';
  status: 'Active' | 'Inactive';
  lastLogin: string;
}

const demoUsers: UserRecord[] = [
  { id: 1, username: 'admin', fullName: 'System Administrator', password: '****', role: 'Admin', status: 'Active', lastLogin: '23/06/2026 09:15' },
  { id: 2, username: 'ravi', fullName: 'Ravi Sharma', password: '****', role: 'User', status: 'Active', lastLogin: '23/06/2026 08:42' },
  { id: 3, username: 'priya', fullName: 'Priya Patel', password: '****', role: 'Viewer', status: 'Active', lastLogin: '22/06/2026 17:30' },
  { id: 4, username: 'anil', fullName: 'Anil Kumar', password: '****', role: 'User', status: 'Inactive', lastLogin: '15/06/2026 11:05' },
];

const API_BASE = '/api/v1/settings/users';

interface DeleteUserDialogProps {
  open: boolean;
  username: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Extracted dialog — scoped independently. */
const DeleteUserDialog: React.FC<DeleteUserDialogProps> = ({ open, username, onConfirm, onCancel }) => {
  useDialog(open);
  useCommand(
    {
      id: 'dialog.delete-user.confirm',
      label: 'Delete User',
      shortcut: 'Enter',
      scope: 'dialog',
      action: onConfirm,
    },
    {
      id: 'dialog.delete-user.cancel',
      label: 'Cancel',
      shortcut: 'Escape',
      scope: 'dialog',
      allowInInput: true,
      action: onCancel,
    },
  );

  if (!open) return null;

  return (
    <FocusScope active>
      <div
        className="marg-dialog-overlay"
        style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}
        onClick={onCancel}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            background: '#f0ece0',
            border: '2px solid var(--marg-border)',
            padding: 0,
            minWidth: 360,
            boxShadow: '4px 4px 0 rgba(0,0,0,0.2)',
          }}
        >
          <div
            style={{
              background: '#8b0000',
              color: '#fff',
              padding: '4px 8px',
              fontWeight: 'bold',
              fontSize: 'var(--marg-font-size-sm)',
            }}
          >
            Confirm Delete
          </div>
          <div style={{ padding: 16 }}>
            <p style={{ fontSize: 'var(--marg-font-size-sm)', margin: '0 0 12px' }}>
              Are you sure you want to delete user{' '}
              <strong>{username}</strong>?
            </p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button
                onClick={onCancel}
                style={{
                  background: '#d4d0c8',
                  border: '1px solid var(--marg-border)',
                  padding: '4px 20px',
                  fontSize: 'var(--marg-font-size-sm)',
                  cursor: 'default',
                }}
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                style={{
                  background: '#8b0000',
                  color: '#fff',
                  border: '1px solid #600',
                  padding: '4px 20px',
                  fontSize: 'var(--marg-font-size-sm)',
                  fontWeight: 'bold',
                  cursor: 'default',
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </FocusScope>
  );
};

interface UserManagementScreenProps {
  onClose: () => void;
}

export const UserManagementScreen: React.FC<UserManagementScreenProps> = ({ onClose }) => {
  const [users, setUsers] = useState<UserRecord[]>(demoUsers);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [apiAvailable, setApiAvailable] = useState(true);

  const [formData, setFormData] = useState({
    username: '',
    fullName: '',
    password: '',
    role: 'User' as 'Admin' | 'User' | 'Viewer',
    status: 'Active' as 'Active' | 'Inactive',
  });

  // CCF: register focusable fields
  useRegisterField({ id: 'usr.username', order: 10, section: 'form', type: 'text' });
  useRegisterField({ id: 'usr.fullName', order: 20, section: 'form', type: 'text' });
  useRegisterField({ id: 'usr.password', order: 30, section: 'form', type: 'text' });

  const resetForm = () => {
    setFormData({ username: '', fullName: '', password: '', role: 'User', status: 'Active' });
    setShowPassword(false);
  };

  const handleSave = async () => {
    if (!formData.username.trim() || !formData.fullName.trim()) return;
    if (!isEditing && !formData.password.trim()) return;

    const payload = {
      ...formData,
      password: isEditing && !formData.password.trim() ? '****' : formData.password,
    };

    try {
      if (isEditing && selectedIdx !== null) {
        await fetch(`${API_BASE}/${users[selectedIdx].id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        setUsers((prev) =>
          prev.map((u, i) =>
            i === selectedIdx ? { ...u, ...payload, lastLogin: u.lastLogin } : u
          )
        );
      } else {
        const res = await fetch(API_BASE, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const newUser: UserRecord = await res.json().catch(() => ({
          id: users.length + 1,
          ...payload,
          password: '****',
          lastLogin: '-',
        }));
        setUsers((prev) => [...prev, newUser]);
      }
    } catch {
      if (isEditing && selectedIdx !== null) {
        setUsers((prev) =>
          prev.map((u, i) =>
            i === selectedIdx ? { ...u, ...payload, password: '****', lastLogin: u.lastLogin } : u
          )
        );
      } else {
        setUsers((prev) => [
          ...prev,
          { id: prev.length + 1, ...payload, password: '****', lastLogin: '-' },
        ]);
      }
    }

    setIsEditing(false);
    setSelectedIdx(null);
    resetForm();
  };

  const handleDelete = async () => {
    if (selectedIdx === null) return;
    const user = users[selectedIdx];
    try {
      await fetch(`${API_BASE}/${user.id}`, { method: 'DELETE' });
    } catch {
      // API unavailable
    }
    setUsers((prev) => prev.filter((_, i) => i !== selectedIdx));
    setSelectedIdx(null);
    setIsEditing(false);
    resetForm();
    setShowDeleteConfirm(false);
  };

  const handleEdit = useCallback(
    (idx: number) => {
      const user = users[idx];
      setFormData({
        username: user.username,
        fullName: user.fullName,
        password: '',
        role: user.role,
        status: user.status,
      });
      setSelectedIdx(idx);
      setIsEditing(true);
      setShowPassword(false);
    },
    [users]
  );

  const handleEscape = useCallback(() => {
    if (isEditing) {
      setIsEditing(false);
      setSelectedIdx(null);
      resetForm();
    } else {
      onClose();
    }
  }, [isEditing, onClose]);

  // CCF: single hook enforces pattern
  useFormScreen({
    scope: 'user-management',
    mode: 'INSERT',
    commands: useMemo(() => [
      {
        id: 'usr.save',
        label: 'Save User',
        shortcut: 'ctrl+w',
        scope: 'user-management',
        action: handleSave,
      },
      {
        id: 'usr.close',
        label: 'Close Screen',
        shortcut: 'F12',
        scope: 'user-management',
        action: onClose,
      },
      {
        id: 'usr.close-esc',
        label: 'Close / Cancel Edit',
        shortcut: 'Escape',
        scope: 'user-management',
        action: handleEscape,
      },
      {
        id: 'usr.delete',
        label: 'Delete Selected User',
        shortcut: 'Delete',
        scope: 'user-management',
        action: () => {
          if (selectedIdx !== null) setShowDeleteConfirm(true);
        },
        enabled: () => selectedIdx !== null,
      },
    ], [handleSave, handleEscape, onClose, selectedIdx]),
  });

  const columns: TableColumn[] = [
    { key: 'sno', label: 'S.No', width: 50, mono: true },
    { key: 'username', label: 'Username', width: 110 },
    { key: 'fullName', label: 'Full Name', width: 180 },
    { key: 'role', label: 'Role', width: 90 },
    { key: 'status', label: 'Status', width: 80 },
    { key: 'lastLogin', label: 'Last Login', width: 140 },
  ];

  const rows: TableRow[] = users.map((u, i) => ({
    id: String(u.id),
    cells: {
      sno: String(i + 1),
      username: u.username,
      fullName: u.fullName,
      role: u.role,
      status: u.status,
      lastLogin: u.lastLogin,
    },
  }));

  const sectionStyle = {
    padding: '8px 12px',
    border: '1px solid var(--marg-border)',
    background: '#f8f6f0',
    marginBottom: 8,
  };

  const sectionHeaderStyle = {
    background: 'var(--marg-green-dark)',
    color: 'var(--marg-active-text)',
    padding: '2px 8px',
    fontSize: 'var(--marg-font-size-sm)',
    fontWeight: 'bold',
    marginBottom: 8,
    marginTop: -8,
    marginLeft: -12,
    marginRight: -12,
  };

  const inputStyle = {
    background: '#fff',
    border: '1px solid var(--marg-border)',
    padding: '2px 6px',
    fontSize: 'var(--marg-font-size-sm)',
  };

  return (
    <WorkAreaScreenFrame
      title="USER MANAGEMENT"
      appLabel="Marg ERP 9+ — Settings > User Management"
      onClose={onClose}
    >
      <div style={{ padding: 12, flex: 1, overflow: 'auto' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          {/* User Form */}
          <NaturalForm>
            <div style={sectionStyle}>
              <div style={sectionHeaderStyle}>
                {isEditing ? 'Edit User' : 'Add New User'}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px' }}>
                <MargInput
                  label="Username"
                  value={formData.username}
                  onChange={(v) => setFormData((prev) => ({ ...prev, username: v }))}
                  width={150}
                  id="usr-username"
                />
                <MargInput
                  label="Full Name"
                  value={formData.fullName}
                  onChange={(v) => setFormData((prev) => ({ ...prev, fullName: v }))}
                  width={200}
                  id="usr-fullname"
                />
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <label
                    htmlFor="usr-password"
                    style={{
                      fontSize: 'var(--marg-font-size-sm)',
                      color: 'var(--marg-blue-label)',
                      fontWeight: 'bold',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Password
                  </label>
                  <div style={{ position: 'relative', display: 'inline-flex' }}>
                    <input
                      id="usr-password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                      placeholder={isEditing ? '(blank = keep current)' : ''}
                      style={{ ...inputStyle, width: 150, paddingRight: 28 }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      style={{
                        position: 'absolute',
                        right: 1, top: 1, bottom: 1, width: 26,
                        background: '#d4d0c8',
                        border: '1px solid var(--marg-border)',
                        cursor: 'default',
                        fontSize: 'var(--marg-font-size-xs)',
                        color: 'var(--marg-text-muted)',
                      }}
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? '🙈' : '👁'}
                    </button>
                  </div>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <label style={{ fontSize: 'var(--marg-font-size-sm)', color: 'var(--marg-blue-label)', fontWeight: 'bold', whiteSpace: 'nowrap' }}>Role</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData((prev) => ({ ...prev, role: e.target.value as 'Admin' | 'User' | 'Viewer' }))}
                    style={{ ...inputStyle, width: 100, fontFamily: 'var(--marg-font-ui)' }}
                  >
                    <option value="Admin">Admin</option>
                    <option value="User">User</option>
                    <option value="Viewer">Viewer</option>
                  </select>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <label style={{ fontSize: 'var(--marg-font-size-sm)', color: 'var(--marg-blue-label)', fontWeight: 'bold', whiteSpace: 'nowrap' }}>Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value as 'Active' | 'Inactive' }))}
                    style={{ ...inputStyle, width: 100, fontFamily: 'var(--marg-font-ui)' }}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                <button
                  onClick={handleSave}
                  style={{ background: 'var(--marg-green-dark)', color: 'var(--marg-active-text)', border: '1px solid var(--marg-border)', padding: '4px 16px', fontSize: 'var(--marg-font-size-sm)', fontWeight: 'bold', cursor: 'default' }}
                >
                  {isEditing ? 'Update User' : 'Add User'}
                </button>
                {isEditing && (
                  <button onClick={() => { setIsEditing(false); setSelectedIdx(null); resetForm(); }}
                    style={{ background: '#d4d0c8', border: '1px solid var(--marg-border)', padding: '4px 16px', fontSize: 'var(--marg-font-size-sm)', cursor: 'default' }}>
                    Cancel
                  </button>
                )}
                {isEditing && (
                  <button onClick={() => setShowDeleteConfirm(true)}
                    style={{ background: '#8b0000', color: '#fff', border: '1px solid #600', padding: '4px 16px', fontSize: 'var(--marg-font-size-sm)', fontWeight: 'bold', cursor: 'default' }}>
                    Delete User
                  </button>
                )}
              </div>
            </div>
          </NaturalForm>

          {/* Users Table */}
          <div style={sectionStyle}>
            <div style={sectionHeaderStyle}>All Users</div>
            <MargTable
              columns={columns}
              rows={rows}
              emptyRowCount={3}
              headerBackground="green"
              onCellEdit={(rowIndex, colKey, value) => {
                setUsers((prev) => prev.map((u, i) => i === rowIndex ? { ...u, [colKey]: value } : u));
              }}
            />
          </div>
        </div>
      </div>

      {/* Extracted dialog — independently scoped */}
      <DeleteUserDialog
        open={showDeleteConfirm && selectedIdx !== null}
        username={selectedIdx !== null ? users[selectedIdx]?.username ?? '' : ''}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />

      {/* Status bar */}
      <div style={{ padding: '2px 8px', background: '#d4d0c8', fontSize: 'var(--marg-font-size-xs)', borderTop: '1px solid var(--marg-border-light)', display: 'flex', gap: 16, color: 'var(--marg-text-muted)' }}>
        <span><strong>Ctrl+W</strong>-Save</span>
        <span><strong>Esc</strong>-{isEditing ? 'Cancel' : 'Close'}</span>
        <span><strong>Del</strong>-Delete</span>
        <span><strong>Enter</strong>-Next Field</span>
        {!apiAvailable && (
          <span style={{ color: 'var(--marg-red-label)' }}>[Demo Mode — API unavailable]</span>
        )}
      </div>
    </WorkAreaScreenFrame>
  );
};
