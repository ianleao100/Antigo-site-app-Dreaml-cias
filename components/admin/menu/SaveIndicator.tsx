
import React from 'react';
import { Loader2, Check, AlertCircle } from 'lucide-react';
import { SaveStatus } from '../../../hooks/useAutoSave';

interface SaveIndicatorProps {
  status: SaveStatus;
}

export const SaveIndicator: React.FC<SaveIndicatorProps> = ({ status }) => {
  if (status === 'IDLE') return null;

  return (
    <div className="flex items-center gap-1 animate-[fadeIn_0.2s] select-none">
      {status === 'SAVING' && (
        <>
          <Loader2 className="size-3 animate-spin text-slate-400" />
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Salvando...</span>
        </>
      )}
      {status === 'SAVED' && (
        <>
          <Check className="size-3 text-emerald-500 stroke-[3]" />
          <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-tighter">Salvo!</span>
        </>
      )}
      {status === 'ERROR' && (
        <>
          <AlertCircle className="size-3 text-red-500" />
          <span className="text-[9px] font-bold text-red-500 uppercase tracking-tighter">Erro ao salvar.</span>
        </>
      )}
    </div>
  );
};
