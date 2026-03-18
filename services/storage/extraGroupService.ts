
import { ProductExtraGroup } from '../../types';
import { KEYS } from './keys';

const DEFAULT_LIBRARY: ProductExtraGroup[] = [
    { 
        id: 'lib-sim-adds', 
        title: 'Deseja adicionar algo?', 
        type: 'INGREDIENTS', 
        required: false, 
        min: 0, 
        max: 10, 
        maxFreeItems: 0,
        items: [
            { 
                id: 'item-bacon', 
                name: 'Bacon Extra', 
                price: 4.50, 
                available: true,
                imageUrl: 'https://images.unsplash.com/photo-1606851091336-69248750d13c?w=150&h=150&fit=crop&q=80' 
            },
            { 
                id: 'item-cheddar', 
                name: 'Queijo Cheddar', 
                price: 3.00, 
                available: true,
                imageUrl: 'https://images.unsplash.com/photo-1612076728845-9734e9e1f57d?w=150&h=150&fit=crop&q=80' 
            },
            { 
                id: 'item-burger', 
                name: 'Hambúrguer 160g', 
                price: 12.00, 
                available: true,
                imageUrl: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=150&h=150&fit=crop&q=80' 
            },
            { 
                id: 'item-mayo', 
                name: 'Maionese da Casa', 
                price: 2.00, 
                available: true,
                imageUrl: 'https://images.unsplash.com/photo-1516054575922-f0b8eeadec1a?w=150&h=150&fit=crop&q=80' 
            }
        ]
    },
    {
        id: 'lib-sim-pref',
        title: 'Como você prefere?',
        type: 'SPECS',
        required: true,
        min: 1,
        max: 1,
        maxFreeItems: 0,
        items: [
             { 
                id: 'item-rare', 
                name: 'Mal Passado', 
                price: 0, 
                available: true, 
                imageUrl: 'https://images.unsplash.com/photo-1627993073994-399066601666?w=400&h=300&fit=crop&q=80'
            },
            { 
                id: 'item-medium', 
                name: 'Ao Ponto', 
                price: 0, 
                available: true, 
                imageUrl: 'https://images.unsplash.com/photo-1549421262-b91c1404481b?w=400&h=300&fit=crop&q=80'
            },
            { 
                id: 'item-well', 
                name: 'Bem Passado', 
                price: 0, 
                available: true, 
                imageUrl: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&h=300&fit=crop&q=80'
            }
        ]
    },
    {
        id: 'lib-sim-suggestions',
        title: 'Que tal um acompanhamento?',
        type: 'CROSS_SELL',
        required: false,
        min: 0,
        max: 3,
        maxFreeItems: 0,
        items: [
            { 
                id: 'item-fries', 
                name: 'Batata Frita Média', 
                price: 9.90, 
                available: true, 
                imageUrl: 'https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?w=400&h=400&fit=crop&q=80' 
            },
            { 
                id: 'item-soda', 
                name: 'Refrigerante Lata 350ml', 
                price: 6.00, 
                available: true, 
                imageUrl: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=150&h=150&fit=crop&q=80' 
            },
            { 
                id: 'item-pudding', 
                name: 'Mini Pudim de Leite', 
                price: 8.00, 
                available: true, 
                imageUrl: 'https://images.unsplash.com/photo-1517260739337-6799d2ff460b?w=400&h=400&fit=crop&q=80' 
            }
        ]
    },
    {
        id: 'lib-sim-disposables',
        title: 'Deseja descartáveis?',
        type: 'DISPOSABLES',
        required: false,
        min: 0,
        max: 1,
        maxFreeItems: 0,
        items: [
            { 
                id: 'item-cutlery-napkins', 
                name: 'Enviar Talheres e Guardanapos', 
                price: 0.00, 
                available: true, 
                imageUrl: 'https://images.unsplash.com/photo-1584345604476-8ec5e12e42dd?w=400&h=400&fit=crop&q=80' 
            },
            { 
                id: 'item-napkins-only', 
                name: 'Enviar apenas Guardanapos', 
                price: 0.00, 
                available: true, 
                imageUrl: 'https://images.unsplash.com/photo-1585589638167-1725b822d725?w=400&h=400&fit=crop&q=80' 
            }
        ]
    }
];

export const extraGroupService = {
    getLibrary: (): ProductExtraGroup[] => {
        try {
            const stored = localStorage.getItem(KEYS.GLOBAL_EXTRA_GROUPS);
            if (!stored) {
                localStorage.setItem(KEYS.GLOBAL_EXTRA_GROUPS, JSON.stringify(DEFAULT_LIBRARY));
                return DEFAULT_LIBRARY;
            }
            return JSON.parse(stored);
        } catch { return DEFAULT_LIBRARY; }
    },

    saveGroup: (group: ProductExtraGroup) => {
        const library = extraGroupService.getLibrary();
        const index = library.findIndex(g => g.id === group.id);
        const updated = index > -1 ? library.map(g => g.id === group.id ? group : g) : [group, ...library];
        localStorage.setItem(KEYS.GLOBAL_EXTRA_GROUPS, JSON.stringify(updated));
        window.dispatchEvent(new Event('storage'));
    },

    deleteGroup: (id: string) => {
        const updated = extraGroupService.getLibrary().filter(g => g.id !== id);
        localStorage.setItem(KEYS.GLOBAL_EXTRA_GROUPS, JSON.stringify(updated));
        window.dispatchEvent(new Event('storage'));
    },

    createNewEmpty: (type: any = 'INGREDIENTS') => {
        const newGroup: ProductExtraGroup = {
            id: `lib-${Date.now()}`,
            title: 'Novo Grupo',
            type,
            items: [],
            required: false,
            min: 0,
            max: 1,
            maxFreeItems: 0
        };
        extraGroupService.saveGroup(newGroup);
        return newGroup;
    }
};
