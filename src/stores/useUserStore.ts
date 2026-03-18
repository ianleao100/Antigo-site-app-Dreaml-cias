
import { create } from 'zustand';
import { UserRole, UserProfile, Address, SavedCard } from '../types';

interface UserState {
  role: UserRole | null;
  userProfile: UserProfile;
  savedAddresses: Address[];
  savedCards: SavedCard[];

  setRole: (role: UserRole | null) => void;
  setUserProfile: (profile: UserProfile) => void;
  setSavedAddresses: (addresses: Address[]) => void;
  setSavedCards: (cards: SavedCard[]) => void;
  
  addAddress: (address: Address) => void;
  removeAddress: (id: string) => void;
}

export const useUserStore = create<UserState>((set) => ({
  role: null,
  userProfile: {
    fullName: 'Maria Silva',
    whatsapp: '(11) 99999-9999',
    email: 'maria.silva@email.com',
    photo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB29XorHVcwJGwRRGWOrz0DhVlWLKH13UCVeoUvBUQYVtfi4Sg8t4D7QPUBbEgAwcMQloRHoTRah8N_ACWg7ba0jVE7lsIJ0_51WjlWuwvC3OGDsFwhokZwKGgHTuVmihk_blPwTJl-U06y1UN7b1-jyTFhnwvPz7jYh7NbxksRuGevLFUeU7Otnn-i7PO80wp8S4npqCD4HX3VA7etXTlNaEVPpV5ArHaB1yd6SCMA_lwf8yYzh3nPNZTfOESDMxm2Tw9RAJtfzAk',
    points: 350
  },
  savedAddresses: [
    { id: '1', label: 'Casa', icon: 'home', street: 'Rua das Flores', number: '123', district: 'Jardim', complement: 'Apt 401', reference: '', lat: -14.2233, lng: -42.7766 },
    { id: '2', label: 'Trabalho', icon: 'work', street: 'Av. Paulista', number: '1000', district: 'Bela Vista', complement: '10º Andar', reference: 'Prédio comercial', lat: -14.2233, lng: -42.7766 },
  ],
  savedCards: [
    { id: '1', type: 'Mastercard', last4: '4455', holder: 'MARIA SILVA' },
    { id: '2', type: 'Visa', last4: '1234', holder: 'MARIA SILVA' }
  ],

  setRole: (role) => set({ role }),
  setUserProfile: (userProfile) => set({ userProfile }),
  setSavedAddresses: (savedAddresses) => set({ savedAddresses }),
  setSavedCards: (savedCards) => set({ savedCards }),
  
  addAddress: (addr) => set((state) => ({ savedAddresses: [...state.savedAddresses, addr] })),
  removeAddress: (id) => set((state) => ({ savedAddresses: state.savedAddresses.filter(a => a.id !== id) }))
}));
