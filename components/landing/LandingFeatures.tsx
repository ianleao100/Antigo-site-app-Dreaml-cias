import React from 'react';
import { User, Users, Coffee } from 'lucide-react';

export const LandingFeatures: React.FC = () => {
  return (
    <div className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="lg:text-center">
          <h2 className="text-base text-[#EA2831] font-bold tracking-wide uppercase">Soluções Corporativas</h2>
          <p className="mt-2 text-3xl leading-8 font-black tracking-tight text-slate-900 sm:text-4xl uppercase">
            Alimentação para sua Empresa
          </p>
          <p className="mt-4 max-w-2xl text-lg text-slate-500 lg:mx-auto font-medium">
            Organizamos nosso cardápio em 3 categorias essenciais para atender todas as necessidades do seu escritório, do almoço rápido à reunião de diretoria.
          </p>
        </div>

        <div className="mt-16">
          <div className="space-y-12 md:space-y-0 md:grid md:grid-cols-3 md:gap-x-8 md:gap-y-12">
            
            {/* Categoria 1: Individual */}
            <div className="flex flex-col items-center text-center group cursor-default">
              <div className="flex items-center justify-center h-20 w-20 rounded-3xl bg-red-50 text-[#EA2831] shadow-sm transition-transform group-hover:scale-110 group-hover:rotate-3 border-2 border-red-100">
                <User className="h-10 w-10" />
              </div>
              <h3 className="mt-6 text-xl leading-6 font-black text-slate-900 uppercase tracking-wide">Executivos</h3>
              <p className="mt-2 text-sm text-slate-500 font-medium max-w-xs leading-relaxed">
                Pratos individuais balanceados e marmitas premium. A solução perfeita para o almoço do dia a dia dos colaboradores.
              </p>
            </div>

            {/* Categoria 2: Equipe */}
            <div className="flex flex-col items-center text-center group cursor-default">
              <div className="flex items-center justify-center h-20 w-20 rounded-3xl bg-blue-50 text-blue-600 shadow-sm transition-transform group-hover:scale-110 group-hover:-rotate-3 border-2 border-blue-100">
                <Users className="h-10 w-10" />
              </div>
              <h3 className="mt-6 text-xl leading-6 font-black text-slate-900 uppercase tracking-wide">Para o Time</h3>
              <p className="mt-2 text-sm text-slate-500 font-medium max-w-xs leading-relaxed">
                Combos generosos de lanches e refeições para compartilhar. Ideal para reuniões de equipe e almoços de sexta-feira.
              </p>
            </div>

            {/* Categoria 3: Eventos */}
            <div className="flex flex-col items-center text-center group cursor-default">
              <div className="flex items-center justify-center h-20 w-20 rounded-3xl bg-amber-50 text-amber-600 shadow-sm transition-transform group-hover:scale-110 group-hover:rotate-3 border-2 border-amber-100">
                <Coffee className="h-10 w-10" />
              </div>
              <h3 className="mt-6 text-xl leading-6 font-black text-slate-900 uppercase tracking-wide">Coffee & Eventos</h3>
              <p className="mt-2 text-sm text-slate-500 font-medium max-w-xs leading-relaxed">
                Kits completos de café da manhã, brunch e happy hour para tornar os eventos e treinamentos da empresa memoráveis.
              </p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};