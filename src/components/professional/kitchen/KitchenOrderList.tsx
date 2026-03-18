
import React from 'react';
import { CheckSquare } from 'lucide-react';
import { Order, OrderStatus } from '../../../types';
import { KitchenOrderCard } from './KitchenOrderCard';
import { SkeletonCard } from '../../ui/skeletons/SkeletonCard';

interface KitchenOrderListProps {
    orders: Order[];
    mode: 'KITCHEN' | 'DELIVERY';
    selectedOrders: string[];
    onToggleSelection: (orderId: string) => void;
    getElapsedTime: (date: Date) => number;
    onSelectOrder: (order: Order) => void;
    onUpdateStatus: (order: Order, status: OrderStatus) => void;
    onRequestCancel: (order: Order, type: 'REJECT' | 'CANCEL') => void;
    onDispatchOpen: (order: Order) => void;
    isLoading?: boolean;
}

export const KitchenOrderList: React.FC<KitchenOrderListProps> = ({
    orders, mode, selectedOrders, onToggleSelection, getElapsedTime,
    onSelectOrder, onUpdateStatus, onRequestCancel, onDispatchOpen, isLoading
}) => {
    return (
        <div className="flex-1 bg-transparent sm:bg-white sm:dark:bg-surface-dark rounded-[24px] p-0 sm:p-3 border-none sm:border sm:border-gray-200 sm:dark:border-gray-800 relative h-full">
            {/* Mobile: Horizontal Carousel | Desktop: Vertical List */}
            <div className="flex flex-row overflow-x-auto sm:flex-col sm:overflow-y-auto gap-3 sm:gap-3 pb-4 sm:pb-0 h-full no-scrollbar snap-x sm:snap-none px-1 sm:px-0">
                {isLoading ? (
                    Array.from({length: 4}).map((_, i) => (
                        <div key={i} className="min-w-[85vw] sm:min-w-0 snap-center">
                            <SkeletonCard variant="ORDER" />
                        </div>
                    ))
                ) : orders.length === 0 ? (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 opacity-50 absolute sm:static inset-0">
                        <span className="text-4xl font-black opacity-20">0</span>
                        <span className="text-[10px] font-bold uppercase tracking-widest mt-2">Vazio</span>
                    </div>
                ) : (
                    orders.map(order => (
                        <div key={order.id} className="relative group min-w-[85vw] sm:min-w-0 snap-center shrink-0">
                            {mode === 'DELIVERY' && (order.status === OrderStatus.READY || order.status === OrderStatus.DISPATCHED) && (
                                <div className="absolute top-3 left-3 z-30">
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); onToggleSelection(order.id); }}
                                        className={`p-1 rounded-lg transition-all ${selectedOrders.includes(order.id) ? 'bg-[#EA2831] text-white' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}
                                    >
                                        <CheckSquare className="w-4 h-4" />
                                    </button>
                                </div>
                            )}
                            <KitchenOrderCard 
                                order={order}
                                elapsedMinutes={getElapsedTime(order.timestamp)}
                                onSelect={onSelectOrder}
                                onUpdateStatus={onUpdateStatus}
                                onRequestCancel={onRequestCancel}
                                onDispatchOpen={onDispatchOpen}
                            />
                            {order.sector && <div className="absolute bottom-3 right-3 z-20 bg-slate-900 text-white text-[8px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider pointer-events-none opacity-80">{order.sector}</div>}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
