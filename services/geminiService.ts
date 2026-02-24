
import { GoogleGenAI } from "@google/genai";
import { Measurement, Pool } from "../types";

const getAiClient = () => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const getAIAdvice = async (pool: Pool, measurement: Measurement) => {
  const ai = getAiClient();
  
  const textPart = {
    text: `
      ANÁLISE TÉCNICA AVANÇADA DE PISCINA:
      - Tipo: ${pool.type}
      - Volume: ${pool.volume} litros
      
      MEDIÇÕES QUÍMICAS:
      - pH: ${measurement.ph}
      - Cloro Livre: ${measurement.cloroLivre || measurement.cloro} ppm
      - Alcalinidade Total: ${measurement.alcalinidade} ppm
      - Ácido Cianúrico (Estabilizador): ${measurement.acidoCianurico} ppm
      - Dureza Cálcica: ${measurement.durezaCalcica} ppm
      - Fosfatos: ${measurement.fosfatos} ppb
      - Sal: ${measurement.sal ? measurement.sal + ' g/L' : 'N/A'}
      - Temperatura: ${measurement.temperatura} ºC
      - ORP: ${measurement.orp ? measurement.orp + ' mV' : 'N/A'}
      
      INSTRUÇÃO: Analise os dados químicos e térmicos para garantir a saúde dos banhistas e a preservação do equipamento.
      Forneça: 
      1. Diagnóstico do Equilíbrio da Água (Índice de Saturação LSI).
      2. Dosagens precisas de produtos para correção (especialmente se o ácido cianúrico estiver alto, o que bloqueia o cloro).
      3. Verificação de Dureza Cálcica (risco de calcificação ou corrosão).
      4. Recomendação específica para o nível de sal/fosfatos se necessário.
      Seja profissional, direto e use unidades de medida (g, ml, kg).
    `
  };

  const parts: any[] = [textPart];

  if (measurement.photos && measurement.photos.length > 0) {
    const base64Data = measurement.photos[0].split(',')[1];
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: base64Data
      }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts },
      config: {
        temperature: 0.3,
      }
    });
    return response.text;
  } catch (error) {
    console.error("Erro ao consultar Gemini:", error);
    return "Desculpe, ocorreu um erro na análise inteligente. Verifique os dados e tente novamente.";
  }
};

export const chatWithExpert = async (message: string) => {
    const ai = getAiClient();
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3.1-pro-preview',
            contents: message,
            config: {
                systemInstruction: "Você é o 'PoolMaster AI', um assistente técnico especialista em manutenção de piscinas. Sua missão é ajudar técnicos em campo com problemas de equilíbrio químico da água (LSI), eletrólise de sal e tratamento de águas verdes."
            }
        });
        return response.text;
    } catch (error) {
        console.error("Erro no chat do especialista:", error);
        return "Erro ao conectar com o servidor da IA.";
    }
}
