
import { useState, useRef, useEffect, useMemo } from 'react';
import { Product, CartItem } from '../types';
import { storageService } from '../services/storageService';

interface UseMenuLogicProps {
    initialProducts?: Product[];
    cart: CartItem[];
    onAddToCart: (item: CartItem) => void;
}

export const useMenuLogic = ({ initialProducts, cart, onAddToCart }: UseMenuLogicProps) => {
    // Data State (Centralized here)
    const [products, setProducts] = useState<Product[]>(initialProducts || []);
    
    // UI State
    const [search, setSearch] = useState<string>('');
    const [activeCategory, setActiveCategory] = useState<string>('ALL');
    const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

    // Load Data Effect
    useEffect(() => {
        if (!initialProducts || initialProducts.length === 0) {
            const loaded = storageService.getProducts();
            setProducts(loaded);
        } else {
            setProducts(initialProducts);
        }
    }, [initialProducts]);

    // Constants - Categoria Enriquecida para UI Corporativa
    const categoryDisplayNames: Record<string, { label: string, icon: string, description: string, theme: string }> = {
        'Individual': { 
            label: 'Executivos', 
            icon: 'person',
            description: 'Refeições individuais para o dia a dia.',
            theme: 'red'
        },
        'Equipe': { 
            label: 'Para o Time', 
            icon: 'groups',
            description: 'Combos perfeitos para reuniões e equipes.',
            theme: 'blue'
        },
        'Eventos': { 
            label: 'Coffee & Drinks', 
            icon: 'coffee',
            description: 'Soluções completas para eventos corporativos.',
            theme: 'amber'
        }
    };

    // --- Filtering Logic ---
    const getProductsByCategory = (categoryKey: string) => {
        return products.filter(p => {
            const matchesCategory = activeCategory === 'ALL' || p.category === categoryKey;
            const belongsToSection = p.category === categoryKey;
            const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
            
            return matchesCategory && belongsToSection && matchesSearch;
        });
    };

    const featuredProducts = useMemo(() => {
        if (activeCategory === 'ALL' && !search) {
            return [...products].slice(0, 6);
        }
        return [];
    }, [products, activeCategory, search]);

    // --- Carousel Logic ---
    const scrollRef = useRef<HTMLDivElement>(null);
    const isPausedRef = useRef<boolean>(false);
    const resumeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        const scrollContainer = scrollRef.current;
        if (!scrollContainer) return;

        let animationFrameId: number;
        const speed = 0.5;

        const autoScroll = () => {
            if (!isPausedRef.current && scrollContainer) {
                if (scrollContainer.scrollLeft >= (scrollContainer.scrollWidth / 2)) {
                    scrollContainer.scrollLeft = 0; 
                } else {
                    scrollContainer.scrollLeft += speed;
                }
            }
            animationFrameId = requestAnimationFrame(autoScroll);
        };

        animationFrameId = requestAnimationFrame(autoScroll);
        return () => cancelAnimationFrame(animationFrameId);
    }, [products]);

    const handleInteractionStart = () => {
        if (resumeTimeoutRef.current) {
            clearTimeout(resumeTimeoutRef.current);
            resumeTimeoutRef.current = null;
        }
        isPausedRef.current = true;
    };

    const handleInteractionEnd = () => {
        if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current);
        resumeTimeoutRef.current = setTimeout(() => {
            isPausedRef.current = false;
        }, 5000);
    };

    // --- Cart Wrappers ---
    const handleAddToCart = (item: CartItem) => {
        onAddToCart(item);
        setSelectedProduct(null);
    };

    const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    return {
        products, search, setSearch, activeCategory, setActiveCategory,
        isMenuOpen, setIsMenuOpen, selectedProduct, setSelectedProduct,
        categoryDisplayNames, getProductsByCategory, featuredProducts,
        scrollRef, handleInteractionStart, handleInteractionEnd,
        handleAddToCart, cartTotal, cartItemCount
    };
};
