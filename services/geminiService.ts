import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please check your environment configuration.");
  }
  return new GoogleGenAI({ apiKey });
};

export const editImageWithGemini = async (
  base64Image: string,
  mimeType: string,
  prompt: string
): Promise<{ imageData: string; mimeType: string } | null> => {
  try {
    const ai = getClient();
    
    // Using the specific model mapped from "Nano banana" or "Gemini 2.5 Flash Image"
    const modelId = 'gemini-2.5-flash-image';

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            text: prompt,
          },
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
        ],
      },
    });

    // Iterate through parts to find the image
    const parts = response.candidates?.[0]?.content?.parts;
    
    if (parts) {
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          return {
            imageData: part.inlineData.data,
            mimeType: part.inlineData.mimeType || 'image/png', // Default or returned type
          };
        }
      }
    }
    
    // Fallback if no image found in response (e.g. model refused or returned only text)
    console.warn("No image data found in response parts", response);
    return null;

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};