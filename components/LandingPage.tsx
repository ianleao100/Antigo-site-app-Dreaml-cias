
import React from 'react';
import { ViewState } from '../types';
import { LandingHero } from './landing/LandingHero';
import { LandingFeatures } from './landing/LandingFeatures';
import { LandingFooter } from './landing/LandingFooter';

interface LandingPageProps {
  onNavigate: (view: ViewState) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-white flex flex-col relative">
      {/* LandingHeader removido conforme solicitado: "Retire esse cabeçalho superior" */}
      
      <main className="flex-grow">
        <LandingHero onNavigate={onNavigate} />
        <LandingFeatures />
      </main>

      <LandingFooter onNavigate={onNavigate} />

      {/* Botão flutuante de entregador removido daqui e movido para o footer conforme solicitado */}
    </div>
  );
};
