
import React, { useState, useEffect } from 'react';
import { BaseModal } from '../../ui/BaseModal';
import { storageService } from '../../../services/storageService';
import { Product, ProductExtraGroup } from '../../../types';
import { Layers, Package, ListTree, CheckCircle, Save, X, AlertTriangle, HelpCircle } from 'lucide-react';
import { ReorderItem } from './reorder/ReorderItem';

interface ReorderModalProps { onClose: () => void; }

export const ReorderModal: React.FC<ReorderModalProps> = ({ onClose }) => {
    const [categories, setCategories] = useState<string[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    
    // Seleção Ativa
    const [selectedCat, setSelectedCat] = useState<string | null>(null);
    const [selectedProd, setSelectedProd] = useState<Product | null>(null);
    const [selectedGroup, setSelectedGroup] = useState<ProductExtraGroup | null>(null);
    
    // Estado de Drag & Drop
    const [dragged, setDragged] = useState<{ idx: number, type: string } | null>(null);
    const [hasChanges, setHasChanges] = useState(false);
    const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

    useEffect(() => {
        setCategories(storageService.getCategories());
        setProducts(storageService.getProducts());
    }, []);

    // Lógica Central de Reordenação (Swap em tempo real)
    const handleDragOver = (e: React.DragEvent, targetIdx: number, type: string) => {
        e.preventDefault();
        if (!dragged || dragged.type !== type || dragged.idx === targetIdx) return;
        
        setHasChanges(true);

        const reorderList = <T,>(list: T[], updater: (l: T[]) => void) => {
            const newList = [...list];
            const [movedItem] = newList.splice(dragged.idx, 1);
            newList.splice(targetIdx, 0, movedItem);
            updater(newList);
            setDragged({ ...dragged, idx: targetIdx }); // Atualiza o índice arrastado para seguir o mouse
        };

        if (type === 'CAT') {
            reorderList(categories, setCategories);
        } else if (type === 'PROD' && selectedCat) {
            // Filtra apenas produtos da categoria atual para reordenar visualmente
            const currentCatProds = products.filter(p => p.category === selectedCat);
            const otherProds = products.filter(p => p.category !== selectedCat);
            
            const newList = [...currentCatProds];
            const [movedItem] = newList.splice(dragged.idx, 1);
            newList.splice(targetIdx, 0, movedItem);
            
            // Reconstrói a lista global mantendo a ordem relativa
            setProducts([...otherProds, ...newList]); // Simplificação: joga modificados pro final ou mantém estrutura
            setDragged({ ...dragged, idx: targetIdx });
        } else if (type === 'GROUP' && selectedProd) {
            const groups = [...(selectedProd.extraGroups || [])];
            const [movedItem] = groups.splice(dragged.idx, 1);
            groups.splice(targetIdx, 0, movedItem);
            
            const updatedProd = { ...selectedProd, extraGroups: groups };
            setSelectedProd(updatedProd);
            setProducts(products.map(p => p.id === updatedProd.id ? updatedProd : p));
            setDragged({ ...dragged, idx: targetIdx });
        } else if (type === 'ITEM' && selectedGroup && selectedProd) {
            const items = [...selectedGroup.items];
            const [movedItem] = items.splice(dragged.idx, 1);
            items.splice(targetIdx, 0, movedItem);
            
            const updatedGroup = { ...selectedGroup, items };
            setSelectedGroup(updatedGroup);
            
            // Propaga a mudança para o produto pai
            const updatedGroups = selectedProd.extraGroups?.map(g => g.id === updatedGroup.id ? updatedGroup : g);
            const updatedProd = { ...selectedProd, extraGroups: updatedGroups };
            setSelectedProd(updatedProd);
            setProducts(products.map(p => p.id === updatedProd.id ? updatedProd : p));
            setDragged({ ...dragged, idx: targetIdx });
        }
    };

    const handleSave = () => {
        storageService.saveCategories(categories);
        storageService.saveProducts(products);
        window.dispatchEvent(new Event('storage'));
        onClose();
    };

    // Filtros de Visualização
    const visibleProds = selectedCat ? products.filter(p => p.category === selectedCat) : [];
    const visibleGroups = selectedProd ? (selectedProd.extraGroups || []) : [];
    const visibleItems = selectedGroup ? selectedGroup.items : [];

    // Configuração das Colunas
    const columns = [
        { 
            title: 'Categorias', icon: Layers, list: categories, type: 'CAT', 
            activeId: selectedCat, 
            onSelect: (id: any) => { setSelectedCat(id); setSelectedProd(null); setSelectedGroup(null); },
            getLabel: (i: any) => i, getSub: (i: any) => `${products.filter(p=>p.category===i).length} itens`
        },
        { 
            title: 'Produtos', icon: Package, list: visibleProds, type: 'PROD', 
            activeId: selectedProd?.id, 
            onSelect: (id: any) => { setSelectedProd(products.find(p=>p.id===id)||null); setSelectedGroup(null); },
            getLabel: (i: any) => i.name, getSub: () => null, getId: (i: any) => i.id
        },
        { 
            title: 'Grupos de Complementos', icon: ListTree, list: visibleGroups, type: 'GROUP', 
            activeId: selectedGroup?.id, 
            onSelect: (id: any) => setSelectedGroup(visibleGroups.find(g=>g.id===id)||null),
            getLabel: (i: any) => i.title, getSub: (i: any) => `${i.items.length} opções`, getId: (i: any) => i.id
        },
        { 
            title: 'Complementos', icon: CheckCircle, list: visibleItems, type: 'ITEM', 
            activeId: null, onSelect: () => {},
            getLabel: (i: any) => i.name, getSub: () => null, getId: (i: any) => i.id
        }
    ];

    return (
        <BaseModal onClose={() => hasChanges ? setShowDiscardConfirm(true) : onClose()} className="max-w-[90vw] w-full h-[85vh]" hideCloseButton={true}>
            <div className="flex flex-col h-full bg-white dark:bg-surface-dark rounded-[32px] overflow-hidden shadow-2xl relative">
                {showDiscardConfirm && (
                    <div className="absolute inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-[fadeIn_0.2s]">
                        <div className="bg-white dark:bg-surface-dark p-8 rounded-[32px] shadow-2xl max-w-sm w-full text-center border-2 border-gray-100 dark:border-gray-800 animate-[scaleIn_0.2s]">
                            <div className="size-20 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6"><AlertTriangle className="w-10 h-10 text-slate-400" /></div>
                            <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">Descartar alterações?</h3>
                            <div className="flex gap-3 mt-6">
                                <button onClick={onClose} className="w-full py-3 bg-gray-100 dark:bg-gray-800 text-slate-500 rounded-xl font-bold text-xs uppercase hover:bg-gray-200">Descartar</button>
                                <button onClick={() => setShowDiscardConfirm(false)} className="w-full py-3 bg-[#EA1D2C] text-white rounded-xl font-bold text-xs uppercase hover:bg-red-700">Continuar</button>
                            </div>
                        </div>
                    </div>
                )}

                <div className="px-8 py-6 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-surface-dark shrink-0 flex justify-between items-start relative z-30">
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-xl font-black text-slate-900 dark:text-white">Reorganizar Cardápio</h3>
                            <div className="group relative flex items-center justify-center">
                                <HelpCircle className="w-5 h-5 text-gray-800 dark:text-gray-200 hover:text-[#EA1D2C] transition-colors cursor-help" />
                                <div className="absolute left-0 top-full mt-3 w-80 p-5 bg-white dark:bg-gray-800 text-slate-600 dark:text-gray-300 text-xs font-medium leading-relaxed rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-[100] text-left">
                                    <ul className="space-y-3">
                                        <li className="flex items-start gap-2">
                                            <span className="shrink-0 mt-1.5 size-1.5 rounded-full bg-slate-300"></span>
                                            <span><strong className="text-slate-900 dark:text-white">Para Reordenar:</strong> Clique e segure no ícone de seis pontos na lateral esquerda do item e arraste-o para cima ou para baixo.</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="shrink-0 mt-1.5 size-1.5 rounded-full bg-slate-300"></span>
                                            <span><strong className="text-slate-900 dark:text-white">Para Navegar:</strong> Clique no nome da Categoria para ver seus Produtos; clique no Produto para ver seus Grupos; e assim por diante.</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="shrink-0 mt-1.5 size-1.5 rounded-full bg-[#EA1D2C]"></span>
                                            <span className="text-[#EA1D2C]"><strong>Dica:</strong> Não esqueça de clicar em Salvar no final para aplicar as mudanças no seu aplicativo.</span>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                        <p className="text-xs text-slate-500 mt-2 font-medium">Personalize a ordem de exibição do seu cardápio para os seus clientes.</p>
                    </div>
                    <button onClick={() => hasChanges ? setShowDiscardConfirm(true) : onClose()} className="p-2 bg-gray-50 rounded-xl hover:text-[#EA1D2C]"><X className="w-5 h-5" /></button>
                </div>
                
                <div className="flex-1 grid grid-cols-4 divide-x divide-gray-100 dark:divide-gray-800 min-h-0 bg-gray-50/30 px-8">
                    {columns.map((col, cIdx) => (
                        <div key={cIdx} className="flex flex-col h-full overflow-hidden">
                            <div className="px-4 py-3 border-b border-gray-100 bg-white/50 flex items-center gap-2 text-xs font-black text-[#1F2937] uppercase tracking-widest"><col.icon className="w-3 h-3" /> {col.title}</div>
                            <div className="flex-1 overflow-y-auto p-2 no-scrollbar">
                                {col.list.length > 0 ? col.list.map((item: any, idx: number) => {
                                    const id = col.getId ? col.getId(item) : item;
                                    return (
                                        <ReorderItem 
                                            key={id} idx={idx} type={col.type} 
                                            label={col.getLabel(item)} sub={col.getSub(item)} 
                                            icon={col.icon} item={item}
                                            active={col.activeId === id} 
                                            isDragging={dragged?.idx === idx && dragged?.type === col.type}
                                            onSelect={() => col.onSelect(id)}
                                            onDragStart={(e, i, t) => setDragged({ idx: i, type: t })}
                                            onDragOver={handleDragOver}
                                            onDragEnd={() => setDragged(null)}
                                        />
                                    );
                                }) : <div className="text-center py-10 text-[10px] text-slate-300 font-bold uppercase">Vazio</div>}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="p-5 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-surface-dark shrink-0 flex justify-between items-center z-20">
                    <button 
                        onClick={() => hasChanges ? setShowDiscardConfirm(true) : onClose()} 
                        className="px-6 py-3 font-bold text-xs text-[#111827] dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800 uppercase tracking-wider border border-gray-200 dark:border-gray-700 rounded-xl transition-all"
                    >
                        Cancelar
                    </button>
                    <button onClick={handleSave} className="bg-[#EA1D2C] hover:bg-red-700 text-white font-black py-3 px-8 rounded-xl shadow-lg shadow-red-500/20 uppercase text-xs tracking-widest flex items-center gap-2 active:scale-95 transition-all"><Save className="w-4 h-4" /> Salvar Ordem</button>
                </div>
            </div>
        </BaseModal>
    );
};
