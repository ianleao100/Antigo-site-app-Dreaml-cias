import React from 'react';

interface MenuCategoryFilterProps {
    categories: Record<string, { label: string, icon: string, description?: string, theme?: string }>;
    activeCategory: string;
    onSelectCategory: (category: string) => void;
}

const Icon: React.FC<{ name: string, className?: string }> = ({ name, className = "" }) => (
  <span className={`material-symbols-outlined ${className}`}>{name}</span>
);

export const MenuCategoryFilter: React.FC<MenuCategoryFilterProps> = ({ categories, activeCategory, onSelectCategory }) => {
    
    const getCategoryStyle = (theme: string | undefined, isActive: boolean) => {
        if (!isActive) return 'bg-white dark:bg-surface-dark border-gray-200 dark:border-gray-700 text-gray-500 hover:bg-gray-50';
        
        switch(theme) {
            case 'blue': return 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/30';
            case 'amber': return 'bg-amber-500 border-amber-500 text-white shadow-md shadow-amber-500/30';
            case 'red': return 'bg-[#EA2831] border-[#EA2831] text-white shadow-md shadow-red-500/30';
            default: return 'bg-slate-900 border-slate-900 text-white shadow-md shadow-slate-500/30';
        }
    };

    return (
        <div className="flex items-center gap-3 overflow-x-auto px-4 pb-4 no-scrollbar">
            <button 
                onClick={() => onSelectCategory('ALL')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-all border ${getCategoryStyle(undefined, activeCategory === 'ALL')}`}
            >
                <Icon name="grid_view" className="text-[18px]" />
                Todos
            </button>
            {Object.keys(categories).map((catKey) => {
                const data = categories[catKey];
                return (
                    <button 
                        key={catKey}
                        onClick={() => onSelectCategory(catKey)}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap transition-all border ${getCategoryStyle(data.theme, activeCategory === catKey)}`}
                    >
                        <Icon name={data.icon} className="text-[18px]" />
                        {data.label}
                    </button>
                );
            })}
        </div>
    );
};