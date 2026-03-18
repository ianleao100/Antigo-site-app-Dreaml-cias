import React, { useRef, useState } from 'react';
import { Loader2, Upload, Image as ImageIcon } from 'lucide-react';

interface ProductMediaUploadProps {
    imageUrl: string;
    productName: string;
    onImageChange: (url: string) => void;
    className?: string;
    hideInput?: boolean;
}

export const ProductMediaUpload: React.FC<ProductMediaUploadProps> = ({ imageUrl, productName, onImageChange, hideInput }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [imageInput, setImageInput] = useState('');
    const [isUploading, setIsUploading] = useState(false);

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setIsUploading(true);
            setTimeout(() => {
                const reader = new FileReader();
                reader.onload = (event) => {
                    if (event.target?.result) {
                        onImageChange(event.target!.result as string);
                        setImageInput('');
                        setIsUploading(false);
                    }
                };
                reader.readAsDataURL(e.target.files![0]);
            }, 800);
        }
    };

    const handleProcessUrl = () => {
        if (!imageInput.trim()) return;
        setIsUploading(true);
        setTimeout(() => {
            onImageChange(imageInput);
            setImageInput('');
            setIsUploading(false);
        }, 500);
    };

    return (
        <div className="flex flex-col items-center w-full gap-4">
            {/* Imagem Quadrada Fixa */}
            <div 
                className="w-full aspect-square bg-gray-50 dark:bg-gray-800 rounded-[24px] border-2 border-dashed border-gray-200 dark:border-gray-700 relative group cursor-pointer hover:border-[#EA1D2C] transition-all overflow-hidden flex items-center justify-center shadow-inner"
                onClick={() => fileInputRef.current?.click()}
            >
                {imageUrl ? (
                    <img src={imageUrl} alt="Preview" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                ) : (
                    <div className="flex flex-col items-center text-slate-400 group-hover:text-[#EA1D2C] transition-colors p-4 text-center">
                        <div className="p-5 bg-white dark:bg-gray-900 rounded-full mb-4 shadow-sm border border-gray-100 dark:border-gray-800 group-hover:scale-110 transition-transform">
                            <ImageIcon className="w-8 h-8" />
                        </div>
                        <span className="text-xs font-black uppercase tracking-wide">Foto do Produto</span>
                    </div>
                )}
                
                {isUploading && (
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-30 flex flex-col items-center justify-center text-white">
                        <Loader2 className="w-8 h-8 animate-spin mb-2" />
                    </div>
                )}
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
            </div>

            {/* Input de URL abaixo da imagem (Opcional) */}
            {!hideInput && (
                <div className="w-full relative">
                    <input 
                        value={imageInput} 
                        onChange={e => setImageInput(e.target.value)} 
                        onKeyDown={e => e.key === 'Enter' && handleProcessUrl()}
                        className="w-full pl-9 pr-9 py-3 bg-gray-100 dark:bg-gray-800 border-none rounded-xl text-[10px] font-bold focus:ring-2 focus:ring-[#EA1D2C] outline-none transition-all placeholder:text-gray-400 text-center" 
                        placeholder="Link da imagem..." 
                    />
                    <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                    {imageInput && (
                        <button onClick={handleProcessUrl} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#EA1D2C] hover:bg-white rounded-lg transition-colors">
                            <Upload className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};