import React, { useState, useRef, useEffect } from 'react';
import { BookOpen, Beef, PlusSquare } from 'lucide-react';

export type MenuTabType = 'CARDAPIO' | 'PRODUTOS' | 'COMPLEMENTOS';

interface MenuTabsProps {
  activeTab: MenuTabType;
  onTabChange: (tab: MenuTabType) => void;
}

export const MenuTabs: React.FC<MenuTabsProps> = ({ activeTab, onTabChange }) => {
  const [lineStyle, setLineStyle] = useState({ left: 0, width: 0 });
  const tabsRef = useRef<Record<string, HTMLButtonElement | null>>({});

  const tabs = [
    { id: 'CARDAPIO' as MenuTabType, label: 'Cardápio', icon: BookOpen },
    { id: 'PRODUTOS' as MenuTabType, label: 'Produtos', icon: Beef },
    { id: 'COMPLEMENTOS' as MenuTabType, label: 'Complementos', icon: PlusSquare },
  ];

  useEffect(() => {
    const currentTab = tabsRef.current[activeTab];
    if (currentTab) {
      setLineStyle({
        left: currentTab.offsetLeft,
        width: currentTab.offsetWidth
      });
    }
  }, [activeTab]);

  return (
    <div className="relative flex items-center gap-2 overflow-x-auto no-scrollbar">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          ref={(el) => (tabsRef.current[tab.id] = el)}
          onClick={() => onTabChange(tab.id)}
          className={`flex items-center gap-2 px-6 py-4 text-sm transition-all relative whitespace-nowrap z-10 ${
            activeTab === tab.id
              ? 'text-[#EA1D2C] font-black'
              : 'text-slate-600 font-bold hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? 'stroke-[3]' : 'stroke-[2]'}`} />
          {tab.label}
        </button>
      ))}
      
      {/* Linha Deslizante Animada */}
      <div 
        className="absolute bottom-0 h-1 bg-[#EA1D2C] rounded-t-full shadow-[0_-2px_6px_rgba(234,40,49,0.3)] transition-all duration-300 ease-in-out z-0"
        style={{ left: lineStyle.left, width: lineStyle.width }}
      />
    </div>
  );
};