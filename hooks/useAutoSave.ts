
import { useState, useCallback, useRef } from 'react';

export type SaveStatus = 'IDLE' | 'SAVING' | 'SAVED' | 'ERROR';

export function useAutoSave() {
  const [status, setStatus] = useState<SaveStatus>('IDLE');
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerSave = useCallback(async (saveFn: () => void | Promise<void>) => {
    setStatus('SAVING');
    try {
      await saveFn();
      setStatus('SAVED');
      
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        setStatus('IDLE');
      }, 2000);
    } catch (error) {
      console.error('Auto-save failed:', error);
      setStatus('ERROR');
    }
  }, []);

  return { status, triggerSave };
}
