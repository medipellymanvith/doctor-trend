import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const MODELS = [
  "gemini-3.6-flash",
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.6-pro",
  "gemini-3.5-pro",
];

export const useModel = async (
  question: string,
  systemInstruction?: string,
) => {
  for (const model of MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: question,
        config: systemInstruction
          ? {
              systemInstruction,
            }
          : undefined,
      });

      const answer = response.text;

      if (!answer) {
        throw new Error("Model returned an empty response");
      }

      return { answer, modelUsed: model };
    } catch (error) {
      console.error(`Gemini model failed: ${model}`, error);
    }
  }
  return null;
};
