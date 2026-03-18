
import React from 'react';
import { formatCurrency } from '../../../shared/utils/mathEngine';

interface PricingFinancialCardProps {
    financials: {
        finalPrice: number;
        totalCost: number;
        netProfit: number;
        margin: number;
        discountAmount: number;
        costProduct: number;
        costPackaging: number;
        laborAmount: number;
        cardFeeAmount: number;
    };
    basePrice: number;
    laborRate: number;
    cardRate: number;
}

export const PricingFinancialCard: React.FC<PricingFinancialCardProps> = ({ financials, basePrice, laborRate, cardRate }) => {
    return (
        <div className="bg-white p-5 rounded-2xl border border-[#EA1D2C] shadow-sm flex flex-col gap-4 h-full relative overflow-hidden">
            {/* Topo */}
            <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Cliente Paga</p>
                <p className="text-3xl font-black text-slate-900 tracking-tight">{formatCurrency(financials.finalPrice)}</p>
            </div>

            {/* Divisória */}
            <div className="border-b border-gray-100 my-1"></div>

            {/* Detalhamento */}
            <div className="space-y-2 text-[10px] font-medium">
                <div className="flex justify-between items-center text-slate-500">
                    <span>Preço Base</span>
                    <span className="font-bold text-slate-700">{formatCurrency(basePrice)}</span>
                </div>
                {financials.discountAmount > 0 && (
                    <div className="flex justify-between items-center text-red-600 font-bold">
                        <span>Desconto</span>
                        <span>- {formatCurrency(financials.discountAmount)}</span>
                    </div>
                )}
                
                {/* Custos Operacionais */}
                <div className="flex justify-between items-center text-gray-800">
                    <span>Custo Produto</span>
                    <span>- {formatCurrency(financials.costProduct)}</span>
                </div>
                <div className="flex justify-between items-center text-gray-800">
                    <span>Embalagem</span>
                    <span>- {formatCurrency(financials.costPackaging)}</span>
                </div>
                <div className="flex justify-between items-center text-gray-800">
                    <span>Mão de Obra ({laborRate}%)</span>
                    <span>- {formatCurrency(financials.laborAmount)}</span>
                </div>
                <div className="flex justify-between items-center text-gray-800">
                    <span>Taxas ({cardRate}%)</span>
                    <span>- {formatCurrency(financials.cardFeeAmount)}</span>
                </div>
            </div>

            {/* Rodapé: Resultados Financeiros (Invertido) */}
            <div className="mt-auto pt-4 border-t border-gray-100">
                <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">Margem de Lucro</span>
                    <span className={`text-sm font-black ${financials.netProfit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                        {financials.margin.toFixed(1)}%
                    </span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-sm font-black text-slate-900 uppercase tracking-tight">Lucro Líquido</span>
                    <span className={`text-lg font-black ${financials.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(financials.netProfit)}
                    </span>
                </div>
            </div>
        </div>
    );
};
