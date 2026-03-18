
import { GoogleGenAI } from "@google/genai";
import pLimit from "p-limit";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const limit = pLimit(3); // Limite de 3 chamadas concorrentes para evitar 429

// Helper para gerar chaves consistentes para o cache
const getCacheKey = (prefix: string, identifier: string) => 
  `gemini_cache_${prefix}_${identifier.trim().toLowerCase().replace(/\s+/g, '_')}`;

// Helper para tratar erros da API
const handleGeminiError = (error: any, fallback: string) => {
    console.error("Gemini API Error:", error);
    // Verifica se é erro de quota (429) ou sobrecarga
    if (error.status === 429 || (error.message && error.message.includes('429'))) {
        console.warn("Quota excedida no Gemini. Usando fallback.");
        return `${fallback}`;
    }
    return fallback;
};

// Feature: Generate attractive menu descriptions with Caching & Rate Limiting
export const generateDishDescription = async (dishName: string, ingredients: string): Promise<string> => {
  const cacheKey = getCacheKey('desc', dishName);
  const cachedData = localStorage.getItem(cacheKey);
  if (cachedData) return cachedData;

  return limit(async () => {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: `Write a mouth-watering, short description (max 20 words) for a dish named "${dishName}" containing these ingredients: ${ingredients}. Make it sound appealing for a food delivery menu.`,
        });
        
        const result = response.text || "Delicious and fresh.";
        localStorage.setItem(cacheKey, result);
        return result;
      } catch (error) {
        return handleGeminiError(error, "Prato delicioso preparado com ingredientes frescos.");
      }
  });
};

// Feature: Generate food images using Gemini 3 Pro Image with Caching & Rate Limiting
export const generateDishImage = async (dishName: string): Promise<string | null> => {
  const cacheKey = getCacheKey('img', dishName);
  const cachedData = localStorage.getItem(cacheKey);
  if (cachedData) return cachedData;

  return limit(async () => {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3-pro-image-preview',
          contents: {
            parts: [{ text: `A professional, high-resolution food photography shot of ${dishName}. Studio lighting, appetizing, 4k resolution.` }],
          },
          config: {
            imageConfig: { aspectRatio: "4:3", imageSize: "1K" }
          }
        });

        for (const part of response.candidates?.[0]?.content?.parts || []) {
          if (part.inlineData) {
            const imgData = `data:image/png;base64,${part.inlineData.data}`;
            try { localStorage.setItem(cacheKey, imgData); } catch (e) { console.warn("Storage quota exceeded"); }
            return imgData;
          }
        }
        return null;
      } catch (error) {
        handleGeminiError(error, "");
        return null;
      }
  });
};

// Feature: Admin dashboard analytics helper
export const analyzeOrderTrends = async (ordersSummary: string): Promise<string> => {
  return limit(async () => {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3-pro-preview',
          contents: `Analyze these recent order trends and suggest 2 strategies to improve sales: ${ordersSummary}`,
          config: {
            thinkingConfig: { thinkingBudget: 1024 }
          }
        });
        return response.text || "Focus on popular items and reduce delivery times.";
      } catch (error) {
        return handleGeminiError(error, "Analise os dados de vendas para encontrar padrões.");
      }
  });
};
