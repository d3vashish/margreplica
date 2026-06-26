import { listen } from '@tauri-apps/api/event';
import { useEffect } from 'react';
import { useCommandStore } from '../command/stores/commandStore';

export function useTauriCommandBridge() {
  useEffect(() => {
    let unlisten: (() => void) | null = null;
    listen<string>('command:execute', (event) => {
      const id = event.payload;
      const cmd = useCommandStore.getState().getById(id);
      if (cmd) cmd.action();
    }).then((fn) => {
      unlisten = fn;
    });
    return () => {
      if (unlisten) unlisten();
    };
  }, []);
}
