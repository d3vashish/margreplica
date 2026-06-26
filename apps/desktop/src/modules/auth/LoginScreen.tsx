import React, { useState, useCallback, useMemo } from 'react';
import { useFormScreen } from '../../command/hooks/useFormScreen';
import { useRegisterField } from '../../command/hooks/useRegisterField';
import { NaturalForm } from '../../command/components/NaturalForm';

interface LoginScreenProps {
  onLogin: (token: string, user: { id: number; username: string; name: string; role: string }) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // CCF: register focusable fields
  useRegisterField({ id: 'login.username', order: 10, section: 'form', type: 'text' });
  useRegisterField({ id: 'login.password', order: 20, section: 'form', type: 'text' });

  const handleLogin = useCallback(async () => {
    if (!username || !password) {
      setError('Please enter username and password');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('http://localhost:3000/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login failed');
        setLoading(false);
        return;
      }
      localStorage.setItem('marg_token', data.token);
      localStorage.setItem('marg_refresh_token', data.refreshToken);
      localStorage.setItem('marg_user', JSON.stringify(data.user));
      onLogin(data.token, data.user);
    } catch {
      setError('Cannot connect to server. Make sure the backend is running.');
      setLoading(false);
    }
  }, [username, password, onLogin]);

  // CCF: single hook enforces pattern
  useFormScreen({
    scope: 'login',
    mode: 'INSERT',
    commands: useMemo(() => [
      {
        id: 'login.submit',
        label: 'Login',
        shortcut: 'ctrl+enter',
        scope: 'login',
        action: handleLogin,
      },
    ], [handleLogin]),
  });

  return (
    <div
      style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1a5c2e 0%, #0d3d1a 50%, #1a5c2e 100%)',
        fontFamily: 'var(--marg-font-ui)',
      }}
    >
      <div
        style={{
          width: 420,
          background: '#d4d0c8',
          border: '2px solid #000',
          boxShadow: '4px 4px 0 rgba(0,0,0,0.3)',
        }}
      >
        {/* Title bar */}
        <div
          style={{
            background: 'linear-gradient(90deg, var(--marg-green-dark), var(--marg-green-mid))',
            color: 'var(--marg-active-text)',
            padding: '6px 12px',
            fontSize: 'var(--marg-font-size-sm)',
            fontWeight: 'bold',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span> Marg ERP 9+ — Login</span>
          <span style={{ fontSize: 10, opacity: 0.7 }}>v9.2.1</span>
        </div>

        {/* Content */}
        <div style={{ padding: '32px 24px' }}>
          {/* Company name */}
          <div
            style={{
              textAlign: 'center',
              marginBottom: 24,
              padding: '12px 0',
              borderBottom: '2px solid var(--marg-green-dark)',
            }}
          >
            <div
              style={{
                fontSize: 18,
                fontWeight: 'bold',
                color: 'var(--marg-green-dark)',
                fontFamily: 'var(--marg-font-ui)',
                letterSpacing: 2,
              }}
            >
              MARG ERP 9+
            </div>
            <div style={{ fontSize: 'var(--marg-font-size-xs)', color: 'var(--marg-text-muted)', marginTop: 4 }}>
              Pharmacy Management System
            </div>
          </div>

          {/* CCF NaturalForm wrapping the form */}
          <NaturalForm onEnterAtEnd={handleLogin}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: 'var(--marg-font-size-sm)',
                    fontWeight: 'bold',
                    marginBottom: 4,
                    color: 'var(--marg-text)',
                  }}
                >
                  User Name
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoFocus
                  style={{
                    width: '100%',
                    padding: '6px 8px',
                    fontFamily: 'var(--marg-font-mono)',
                    fontSize: 'var(--marg-font-size-sm)',
                    background: '#fff',
                    border: '2px inset #888',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: 'var(--marg-font-size-sm)',
                    fontWeight: 'bold',
                    marginBottom: 4,
                    color: 'var(--marg-text)',
                  }}
                >
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '6px 8px',
                    fontFamily: 'var(--marg-font-mono)',
                    fontSize: 'var(--marg-font-size-sm)',
                    background: '#fff',
                    border: '2px inset #888',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              {error && (
                <div
                  style={{
                    padding: '8px 12px',
                    background: '#ffe0e0',
                    border: '1px solid #cc0000',
                    color: '#cc0000',
                    fontSize: 'var(--marg-font-size-xs)',
                    fontWeight: 'bold',
                  }}
                >
                  {error}
                </div>
              )}

              <button
                onClick={handleLogin}
                disabled={loading}
                style={{
                  padding: '8px 24px',
                  background: 'var(--marg-green-dark)',
                  color: 'var(--marg-active-text)',
                  border: '2px outset #888',
                  fontFamily: 'var(--marg-font-ui)',
                  fontSize: 'var(--marg-font-size-sm)',
                  fontWeight: 'bold',
                  cursor: loading ? 'wait' : 'pointer',
                  width: '100%',
                  marginTop: 8,
                }}
              >
                {loading ? 'Logging in...' : 'Login (Ctrl+Enter)'}
              </button>
            </div>
          </NaturalForm>

          {/* Demo hint */}
          <div
            style={{
              marginTop: 20,
              padding: '8px 12px',
              background: '#f0f0e8',
              border: '1px solid var(--marg-border)',
              fontSize: 'var(--marg-font-size-xs)',
              color: 'var(--marg-text-muted)',
              textAlign: 'center',
            }}
          >
            Demo: admin / admin123
          </div>
        </div>

        {/* Bottom bar */}
        <div
          style={{
            padding: '4px 12px',
            background: '#d4d0c8',
            borderTop: '1px solid var(--marg-border-light)',
            fontSize: 'var(--marg-font-size-xs)',
            color: 'var(--marg-text-muted)',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>Powered by Marg Compusoft</span>
          <span>© 2025 Marg ERP</span>
        </div>
      </div>
    </div>
  );
};
