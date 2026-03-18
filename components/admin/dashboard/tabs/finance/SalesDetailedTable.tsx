
import React from 'react';
import { TrendingUp, TrendingDown, Info } from 'lucide-react';
import { formatCurrency } from '../../../../../shared/utils/mathEngine';

interface SalesDetailedTableProps {
    gross: number;
    discounts: number;
    delivery: number;
    net: number;
    growth: number;
    prevLabel: string;
}

export const SalesDetailedTable: React.FC<SalesDetailedTableProps> = ({ 
    gross, discounts, delivery, net, growth, prevLabel 
}) => {
    const isUp = growth >= 0;

    return (
        <div className="bg-white dark:bg-surface-dark rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
            <div className="px-8 py-6 border-b border-gray-50 dark:border-gray-800 flex justify-between items-center">
                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-[0.2em]">Resumo de Vendas Detalhado</h3>
                <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${isUp ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                    {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {Math.abs(growth).toFixed(1)}% {isUp ? 'a mais' : 'a menos'} que {prevLabel}
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-gray-50/50 dark:bg-gray-800/30">
                            <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Indicador</th>
                            <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Valor Total</th>
                            <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Impacto</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                        <tr className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-8 py-5 font-bold text-slate-700 dark:text-gray-300">Total Bruto (Itens + Taxas)</td>
                            <td className="px-8 py-5 text-right font-black text-slate-900 dark:text-white">{formatCurrency(gross)}</td>
                            <td className="px-8 py-5 text-right text-[10px] font-bold text-slate-400">100%</td>
                        </tr>
                        <tr className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-8 py-5 font-bold text-slate-700 dark:text-gray-300">Descontos Aplicados</td>
                            <td className="px-8 py-5 text-right font-black text-red-500">-{formatCurrency(discounts)}</td>
                            <td className="px-8 py-5 text-right text-[10px] font-bold text-red-400">-{((discounts/gross)*100 || 0).toFixed(1)}%</td>
                        </tr>
                        <tr className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-8 py-5 font-bold text-slate-700 dark:text-gray-300">Taxas de Entrega Revolvidas</td>
                            <td className="px-8 py-5 text-right font-black text-blue-500">{formatCurrency(delivery)}</td>
                            <td className="px-8 py-5 text-right text-[10px] font-bold text-blue-400">{((delivery/gross)*100 || 0).toFixed(1)}%</td>
                        </tr>
                        <tr className="bg-primary/5">
                            <td className="px-8 py-6 font-black text-primary text-base uppercase tracking-wider">Valor Líquido Recebido</td>
                            <td className="px-8 py-6 text-right font-black text-primary text-2xl font-display">{formatCurrency(net)}</td>
                            <td className="px-8 py-6 text-right">
                                <div className="p-2 bg-white rounded-lg shadow-sm inline-block"><Info className="w-4 h-4 text-primary" /></div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
};
