
import React, { useRef, useState } from 'react';
import { GripVertical, ChevronRight } from 'lucide-react';

interface ReorderItemProps {
    item: any;
    idx: number;
    type: string;
    label: string;
    sub?: string | null;
    active: boolean;
    isDragging: boolean;
    icon?: any;
    onSelect: () => void;
    onDragStart: (e: React.DragEvent, idx: number, type: string) => void;
    onDragOver: (e: React.DragEvent, idx: number, type: string) => void;
    onDragEnd: () => void;
}

export const ReorderItem: React.FC<ReorderItemProps> = ({
    idx, type, label, sub, active, isDragging, icon: Icon, onSelect,
    onDragStart, onDragOver, onDragEnd
}) => {
    const [allowDrag, setAllowDrag] = useState(false);
    const itemRef = useRef<HTMLDivElement>(null);

    const handleDragStart = (e: React.DragEvent) => {
        e.dataTransfer.effectAllowed = 'move';
        
        // Remove a imagem fantasma padrão do drag (Drag Preview) para evitar duplicação visual
        const img = new Image();
        img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAUEBAAAACwAAAAAAQABAAACAkQBADs=';
        e.dataTransfer.setDragImage(img, 0, 0);

        onDragStart(e, idx, type);
    };

    return (
        <div
            ref={itemRef}
            draggable={allowDrag}
            onDragStart={handleDragStart}
            onDragOver={(e) => { e.preventDefault(); onDragOver(e, idx, type); }}
            onDragEnd={onDragEnd}
            className={`
                flex items-stretch mb-2 rounded-xl border select-none relative overflow-hidden group 
                ${(isDragging || active)
                    ? 'bg-slate-50 dark:bg-white/5 border-[#EA1D2C] shadow-sm z-10' 
                    : 'bg-white dark:bg-surface-dark border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600'
                }
                opacity-100
            `}
        >
            {/* Grip Handle - Gatilho do Drag */}
            <div 
                className={`
                    w-12 shrink-0 flex items-center justify-center border-r cursor-grab active:cursor-grabbing
                    ${active 
                        ? 'border-[#EA1D2C] text-[#EA1D2C] bg-red-50/20' 
                        : 'border-slate-300 dark:border-slate-700 bg-gray-50 dark:bg-gray-800 text-slate-500 dark:text-slate-400 group-hover:text-[#EA1D2C] hover:bg-gray-200 dark:hover:bg-gray-700' 
                    }
                `}
                onMouseEnter={() => setAllowDrag(true)}
                onMouseLeave={() => setAllowDrag(false)}
            >
                <GripVertical className="w-5 h-5" />
            </div>

            {/* Conteúdo Clicável */}
            <div 
                className="flex-1 flex items-center justify-between p-3 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5" 
                onClick={onSelect}
            >
                <div className="flex-1 min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                        {Icon && <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#EA1D2C]' : 'text-slate-600 dark:text-slate-400'}`} />}
                        <p className={`text-xs font-bold truncate ${active ? 'text-[#EA1D2C]' : 'text-slate-700 dark:text-white'}`}>{label}</p>
                    </div>
                    {sub && <p className="text-[9px] text-gray-500 dark:text-gray-400 truncate mt-0.5 ml-0.5 font-medium">{sub}</p>}
                </div>
                {active && <ChevronRight className="w-4 h-4 text-[#EA1D2C]" />}
            </div>
        </div>
    );
};
