import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeStrategyImage = async (
  imageBase64: string, 
  mimeType: string
): Promise<string> => {
  try {
    const prompt = `
      You are a professional quantitative trading strategist. 
      Analyze the provided trading strategy chart image strictly.
      
      The user wants a "Natural Language Description" of the strategy shown (likely a Trend Following / Moving Average Crossover strategy).
      
      Output a structured response in CHINESE (Simplified) covering the following sections clearly:
      
      1. **核心逻辑 (Core Logic)**: Explain the trend following philosophy.
      2. **入场信号 (Entry Signal)**: Identify the specific crossover event (e.g., Golden Cross where Short MA crosses above Long MA).
      3. **离场/止损 (Exit & Stop Loss)**: Describe when to sell (Trend Reversal/Death Cross) and how stop loss is likely managed based on the visual.
      4. **关键指标 (Key Metrics)**: Mention the Risk/Reward ratio, Success Rate, and Timeframes if visible.
      5. **自然语言总结 (Summary)**: A cohesive paragraph summarizing how a trader would execute this step-by-step.
      
      Keep the tone professional yet accessible.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: imageBase64
            }
          },
          { text: prompt }
        ]
      }
    });

    return response.text || "Unable to generate analysis.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("Failed to analyze the strategy image.");
  }
};

export const generateStrategyText = async (topic: string): Promise<string> => {
   try {
    const prompt = `
      Write a detailed trading strategy description based on this topic: "${topic}".
      Use the structure: Core Logic, Entry Rules, Exit Rules, Risk Management.
      Output in Chinese (Simplified).
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });

    return response.text || "Unable to generate strategy text.";
  } catch (error) {
    console.error("Gemini Text Gen Error:", error);
    throw new Error("Failed to generate strategy text.");
  }
}