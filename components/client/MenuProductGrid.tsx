import React from 'react';
import { Product } from '../../types';
import { MenuProductCard } from './MenuProductCard';

interface MenuProductGridProps {
    categoryDisplayNames: Record<string, { label: string, icon: string, description?: string, theme?: string }>;
    getProductsByCategory: (categoryKey: string) => Product[];
    onSelectProduct: (product: Product) => void;
}

const Icon: React.FC<{ name: string, className?: string }> = ({ name, className = "" }) => (
  <span className={`material-symbols-outlined ${className}`}>{name}</span>
);

export const MenuProductGrid: React.FC<MenuProductGridProps> = ({ 
    categoryDisplayNames, 
    getProductsByCategory, 
    onSelectProduct 
}) => {
    
    const getThemeStyles = (theme: string = 'red') => {
        switch(theme) {
            case 'blue': return { 
                bg: 'bg-blue-50 dark:bg-blue-900/10', 
                text: 'text-blue-700 dark:text-blue-300', 
                iconBg: 'bg-blue-100 dark:bg-blue-800',
                border: 'border-blue-100 dark:border-blue-800'
            };
            case 'amber': return { 
                bg: 'bg-amber-50 dark:bg-amber-900/10', 
                text: 'text-amber-700 dark:text-amber-300', 
                iconBg: 'bg-amber-100 dark:bg-amber-800',
                border: 'border-amber-100 dark:border-amber-800'
            };
            default: return { 
                bg: 'bg-red-50 dark:bg-red-900/10', 
                text: 'text-[#EA2831] dark:text-red-300', 
                iconBg: 'bg-red-100 dark:bg-red-800',
                border: 'border-red-100 dark:border-red-800'
            };
        }
    };

    return (
        <section className="mt-2 px-4 pb-20">
            {Object.keys(categoryDisplayNames).map((catKey) => {
                const data = categoryDisplayNames[catKey];
                const catProducts = getProductsByCategory(catKey);
                if (catProducts.length === 0) return null;

                const styles = getThemeStyles(data.theme);

                return (
                    <div key={catKey} className="mb-10 animate-[fadeIn_0.3s]">
                        {/* Section Header Card */}
                        <div className={`flex items-center gap-4 p-5 rounded-3xl mb-5 border-2 ${styles.bg} ${styles.border} shadow-sm`}>
                            <div className={`p-3.5 rounded-2xl flex items-center justify-center shadow-sm ${styles.iconBg} ${styles.text}`}>
                                <Icon name={data.icon} className="text-[28px]" />
                            </div>
                            <div className="flex flex-col">
                                <h2 className={`text-xl font-black leading-none uppercase tracking-tight ${styles.text}`}>
                                    {data.label}
                                </h2>
                                {data.description && (
                                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-1.5 leading-tight opacity-90">
                                        {data.description}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-col gap-4">
                            {catProducts.map(product => (
                                <MenuProductCard 
                                    key={product.id}
                                    product={product}
                                    onClick={onSelectProduct}
                                    variant="list"
                                />
                            ))}
                        </div>
                    </div>
                );
            })}
        </section>
    );
};