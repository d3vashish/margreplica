import React from 'react';

interface ClassicWindowFrameProps {
  title: string;
}

export const ClassicWindowFrame: React.FC<ClassicWindowFrameProps> = ({ title }) => {
  return (
    <div
      style={{
        height: 'var(--marg-title-bar-height)',
        background: 'linear-gradient(90deg, #1a3a5c 0%, #2d5a8a 40%, #1a3a5c 100%)',
        color: 'var(--marg-active-text)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 4px',
        fontSize: 'var(--marg-font-size-sm)',
        fontWeight: 'bold',
        flexShrink: 0,
        userSelect: 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{
          width: 16, height: 16, background: '#4a90d9',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 10, fontWeight: 'bold', border: '1px solid #2d5a8a',
        }}>
          M
        </span>
        <span>{title}</span>
      </div>
      <div style={{ display: 'flex', gap: 2 }}>
        {['─', '□', '✕'].map((icon, i) => (
          <button
            key={i}
            style={{
              width: 22, height: 20, minWidth: 'auto',
              padding: 0, fontSize: 12, lineHeight: 1,
              background: i === 2 ? '#c44' : '#d4d0c8',
              color: i === 2 ? 'white' : 'black',
              border: '1px solid',
              borderColor: '#ffffff #808080 #808080 #ffffff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            {icon}
          </button>
        ))}
      </div>
    </div>
  );
};
