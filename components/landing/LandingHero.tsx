
import React from 'react';
import { ArrowRight, Utensils } from 'lucide-react';
import { ViewState } from '../../types';

interface LandingHeroProps {
  onNavigate: (view: ViewState) => void;
}

export const LandingHero: React.FC<LandingHeroProps> = ({ onNavigate }) => {
  return (
    <div className="relative w-full h-[600px] md:h-[750px] flex items-center justify-center overflow-hidden">
      {/* Background Image Banner */}
      <div 
        className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 hover:scale-105"
        style={{ 
          backgroundImage: `url('https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-1.2.1&auto=format&fit=crop&w=1920&q=80')` 
        }}
      >
        <div className="absolute inset-0 bg-black/45 backdrop-blur-[1px]" />
      </div>

      <div className="relative z-10 text-center px-4 max-w-5xl animate-[fadeIn_0.6s_ease-out]">
        <h1 className="text-4xl sm:text-6xl md:text-8xl font-black text-white leading-[1.1] mb-6 drop-shadow-2xl">
          Delicious food delivered<br />
          <span className="text-[#EA2831]">with AI precision</span>
        </h1>
        
        <p className="text-base sm:text-xl md:text-2xl text-slate-100 font-bold mb-10 max-w-3xl mx-auto drop-shadow-lg opacity-90">
          Experience the future of food delivery. Fast, fresh, and intelligently managed from kitchen to doorstep.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <button 
            onClick={() => onNavigate('CLIENT_MENU')}
            className="group relative bg-[#EA2831] hover:bg-red-700 text-white px-14 py-6 rounded-full font-black text-2xl uppercase tracking-[0.1em] shadow-[0_20px_50px_rgba(234,40,49,0.4)] transition-all active:scale-95 flex items-center gap-4 overflow-hidden"
          >
            <div className="absolute inset-0 bg-white/10 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out"></div>
            
            <div className="p-2 bg-white/20 rounded-full">
              <Utensils className="w-6 h-6 group-hover:rotate-12 transition-transform" />
            </div>
            
            <span>Fazer Pedido</span>
            
            <ArrowRight className="w-7 h-7 group-hover:translate-x-2 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};
