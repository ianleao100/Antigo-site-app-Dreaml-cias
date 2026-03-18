
import React, { useState, useRef, useEffect } from 'react';
import { Camera, Trash2, Tag, GripVertical, Edit2, X } from 'lucide-react';
import { ProductExtraItem } from '../../../../types';
import { maskCurrency, parseCurrencyToNumber, formatCurrency, roundFinance } from '../../../../shared/utils/mathEngine';

interface ExtraItemRowProps {
  item: ProductExtraItem;
  onUpdate: (field: keyof ProductExtraItem, value: any) => void;
  onDelete: () => void;
  isDragging?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDragEnd?: () => void;
}

export const ExtraItemRow: React.FC<ExtraItemRowProps> = ({ 
  item, onUpdate, onDelete,
  isDragging, onDragStart, onDragOver, onDragEnd 
}) => {
  const [activeField, setActiveField] = useState<'NAME' | 'PRICE' | null>(null);
  const [showDiscountInput, setShowDiscountInput] = useState(false);
  const [allowDrag, setAllowDrag] = useState(false);
  
  const [tempName, setTempName] = useState(item.name);
  const [tempPrice, setTempPrice] = useState(item.price);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const priceInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (item.discount && item.discount > 0) setShowDiscountInput(true);
  }, []);

  useEffect(() => {
    if (activeField !== 'NAME') setTempName(item.name);
    if (activeField !== 'PRICE') setTempPrice(item.price);
  }, [item, activeField]);

  useEffect(() => {
    if (activeField === 'NAME' && nameInputRef.current) {
        nameInputRef.current.focus();
    }
    if (activeField === 'PRICE' && priceInputRef.current) {
        priceInputRef.current.focus();
    }
  }, [activeField]);

  const discountedPrice = item.discount ? (
    item.discountType === 'PERCENT' 
      ? roundFinance(item.price * (1 - (item.discount / 100)))
      : roundFinance(Math.max(0, item.price - item.discount))
  ) : item.price;

  const saveName = () => {
      if (tempName.trim() !== item.name) onUpdate('name', tempName);
      setActiveField(null);
  };

  const savePrice = () => {
      if (tempPrice !== item.price) onUpdate('price', tempPrice);
      setActiveField(null);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (ev) => onUpdate('imageUrl', ev.target?.result as string);
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const toggleDiscountType = () => {
      onUpdate('discountType', item.discountType === 'PERCENT' ? 'FIXED' : 'PERCENT');
  };

  const openDiscountInput = () => {
      if (!item.discountType) onUpdate('discountType', 'FIXED');
      setShowDiscountInput(true);
  };

  const getCleanValue = (val: string | number) => {
      const strVal = typeof val === 'number' ? maskCurrency(val) : val;
      return strVal.replace('R$', '').trim();
  };

  const baseClasses = "flex items-center gap-3 p-2 bg-white dark:bg-gray-800 border rounded-2xl shadow-sm group transition-all";
  const dragClasses = isDragging 
    ? "border-[#EA1D2C] ring-1 ring-[#EA1D2C] bg-red-50/20 shadow-md relative z-10" 
    : "border-gray-100 dark:border-gray-700 hover:border-[#EA1D2C]/30";
  const editClasses = activeField ? "border-[#EA1D2C] ring-1 ring-[#EA1D2C]/20" : "";

  const valueInputContainerClass = "bg-white dark:bg-gray-900 px-2 py-0.5 rounded-xl border-2 border-slate-200 dark:border-gray-700 flex items-center gap-1 h-10 transition-colors focus-within:border-[#EA1D2C] focus-within:bg-gray-50 dark:focus-within:bg-black";
  const valueInputClass = "w-full bg-transparent border-none p-0 text-sm font-black text-slate-900 dark:text-white focus:ring-0 text-right placeholder:text-slate-300";

  return (
    <div 
        draggable={allowDrag}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
        className={`${baseClasses} ${activeField ? editClasses : dragClasses}`}
    >
      <div 
        onMouseEnter={() => setAllowDrag(true)}
        onMouseLeave={() => setAllowDrag(false)}
        className="cursor-grab active:cursor-grabbing p-1"
      >
        <GripVertical className={`size-4 ${isDragging ? 'text-[#EA1D2C]' : 'text-slate-300'}`} />
      </div>
      
      {/* Photo Picker */}
      <div onClick={() => fileInputRef.current?.click()} className={`size-12 bg-gray-50 dark:bg-gray-900 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl flex flex-col items-center justify-center shrink-0 relative overflow-hidden group/photo cursor-pointer hover:border-[#EA1D2C]/50 transition-colors`} title="Alterar imagem">
        {item.imageUrl ? <img src={item.imageUrl} className="w-full h-full object-cover" alt="" /> : <Camera className="size-4 text-slate-300 group-hover/photo:text-[#EA1D2C] transition-colors" />}
        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
      </div>

      {/* Middle Section: Flexible Name */}
      <div className="flex-1 min-w-0">
        {activeField === 'NAME' ? (
            <div className="flex items-center gap-2">
                <input 
                  ref={nameInputRef}
                  value={tempName} 
                  onChange={e => setTempName(e.target.value)}
                  onBlur={saveName}
                  onKeyDown={e => { if (e.key === 'Enter') saveName(); if (e.key === 'Escape') { setTempName(item.name); setActiveField(null); } }}
                  className="w-full bg-gray-50 dark:bg-gray-900 border-b-2 border-[#EA1D2C] p-1 font-bold text-sm text-slate-700 dark:text-white focus:ring-0 placeholder:text-slate-300 rounded-t-lg outline-none"
                  placeholder="Nome do complemento..."
                />
            </div>
        ) : (
            <div className="flex flex-col cursor-pointer" onClick={() => setActiveField('NAME')}>
                <p className="font-bold text-sm text-slate-700 dark:text-white truncate hover:text-[#EA1D2C] transition-colors" title={item.name}>{item.name}</p>
                {item.discount && item.discount > 0 ? (
                    <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-slate-400 line-through decoration-red-400 decoration-1">{formatCurrency(item.price)}</span>
                        <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-1.5 rounded">{formatCurrency(discountedPrice)}</span>
                    </div>
                ) : null}
            </div>
        )}
      </div>

      {/* Right Section: Inputs & Actions */}
      <div className="flex items-center gap-2 shrink-0">
         
         {/* Discount Input Inline */}
         {showDiscountInput && (
             <div className={`${valueInputContainerClass} w-40 animate-[fadeIn_0.2s]`}>
                 <button 
                    onClick={toggleDiscountType}
                    className="h-full px-2 text-[10px] font-black text-[#EA1D2C] hover:bg-red-50 transition-colors border-r border-slate-200 dark:border-gray-700 mr-1 rounded-l-lg"
                    title="Mudar tipo"
                 >
                    {item.discountType === 'PERCENT' ? '%' : 'R$'}
                 </button>
                 <input 
                    type="text"
                    inputMode={item.discountType === 'PERCENT' ? 'text' : 'numeric'}
                    value={(!item.discountType || item.discountType === 'FIXED') ? getCleanValue(item.discount || 0) : item.discount}
                    onChange={e => {
                        const val = e.target.value;
                        if (!item.discountType || item.discountType === 'FIXED') {
                            onUpdate('discount', parseCurrencyToNumber(val));
                        } else {
                            onUpdate('discount', val); 
                        }
                    }}
                    className={valueInputClass}
                    placeholder="0"
                 />
                 <button onClick={() => { onUpdate('discount', 0); setShowDiscountInput(false); }} className="h-full pl-2 text-slate-400 hover:text-[#EA1D2C] transition-colors"><X className="size-3.5" /></button>
             </div>
         )}

         {/* Discount Toggle Trigger */}
         {!showDiscountInput && (
             <button onClick={openDiscountInput} className={`p-2 rounded-lg transition-colors text-[#EA1D2C] hover:bg-red-50`} title="Adicionar Desconto">
                 <Tag className="size-4" />
             </button>
         )}

         {/* Price Input - Expanded Width & Mask */}
         <div 
            className={`${valueInputContainerClass} w-32 cursor-pointer ${activeField !== 'PRICE' ? 'hover:border-[#EA1D2C]/50' : ''}`} 
            onClick={() => activeField !== 'PRICE' && setActiveField('PRICE')}
         >
            {activeField === 'PRICE' ? (
                <>
                    <span className="text-[10px] font-black text-slate-400 mr-1">R$</span>
                    <input 
                        ref={priceInputRef}
                        type="text" 
                        inputMode="numeric"
                        value={getCleanValue(tempPrice)} 
                        onChange={e => setTempPrice(parseCurrencyToNumber(e.target.value))}
                        onBlur={savePrice}
                        onKeyDown={e => { if (e.key === 'Enter') savePrice(); if (e.key === 'Escape') { setTempPrice(item.price); setActiveField(null); } }}
                        className={valueInputClass}
                        placeholder="0,00"
                    />
                </>
            ) : (
                item.price === 0 && !item.discount ? (
                    <span className="w-full text-center text-[#2E7D32] font-bold uppercase text-xs bg-emerald-50/50 rounded py-1">Grátis</span>
                ) : (
                    <>
                        <span className={`text-[10px] font-black ${item.discount ? 'text-slate-300 line-through' : 'text-slate-400'}`}>R$</span>
                        <span className={`w-full text-sm font-black text-right block ${item.discount ? 'text-slate-300 line-through' : 'text-slate-900 dark:text-white'}`}>
                            {getCleanValue(item.price)}
                        </span>
                    </>
                )
            )}
        </div>

        {/* Actions Separator */}
        <div className="w-px h-6 bg-gray-100 dark:bg-gray-800 mx-1"></div>

        {/* Actions */}
        <div className="flex items-center gap-1">
            <button onClick={() => setActiveField('NAME')} className={`p-1.5 rounded-lg transition-colors ${activeField === 'NAME' ? 'text-white bg-[#EA1D2C]' : 'text-[#EA1D2C] hover:bg-red-50'}`} title="Editar Nome"><Edit2 className="size-3.5" /></button>
            <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-1.5 text-[#EA1D2C] hover:bg-red-50 rounded-lg transition-colors" title="Excluir"><Trash2 className="size-3.5" /></button>
        </div>
      </div>
    </div>
  );
};
