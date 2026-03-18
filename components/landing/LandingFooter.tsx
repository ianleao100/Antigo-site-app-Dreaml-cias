
import React from 'react';
import { Users, ShieldCheck, Bike } from 'lucide-react';
import { Button } from '../Button';
import { ViewState } from '../../types';

interface LandingFooterProps {
  onNavigate: (view: ViewState) => void;
}

export const LandingFooter: React.FC<LandingFooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-slate-900 text-white py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
          <div>
            <h3 className="text-2xl font-black mb-4 tracking-tight">DeliveryMaster AI</h3>
            <p className="text-slate-400 font-medium max-w-sm">A inteligência por trás do sabor. Gerenciamento inteligente da cozinha até a porta do seu cliente.</p>
          </div>
          <div className="flex flex-col items-start md:items-end space-y-6">
            <h3 className="text-lg font-bold uppercase tracking-widest text-slate-500">Acesso Restrito</h3>
            <div className="flex flex-wrap gap-4 justify-start md:justify-end">
              <Button variant="secondary" onClick={() => onNavigate('RIDER_LOGIN')} className="bg-orange-600 hover:bg-orange-700">
                <Bike className="w-4 h-4 mr-2" />
                Acesso Entregador
              </Button>
              <Button variant="secondary" onClick={() => onNavigate('PROFESSIONAL_LOGIN')}>
                <Users className="w-4 h-4 mr-2" />
                Equipe
              </Button>
              <Button variant="secondary" onClick={() => onNavigate('ADMIN_LOGIN')}>
                <ShieldCheck className="w-4 h-4 mr-2" />
                Painel Admin
              </Button>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-800 pt-8 text-center text-slate-500 text-sm font-bold">
          &copy; 2024 DeliveryMaster AI. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  );
};
