import React from 'react';
import { AppShell } from './layout/AppShell';
import { KeyboardEngine } from './command/components/KeyboardEngine';

const App: React.FC = () => {
  return (
    <>
      <KeyboardEngine />
      <AppShell />
    </>
  );
};

export default App;
