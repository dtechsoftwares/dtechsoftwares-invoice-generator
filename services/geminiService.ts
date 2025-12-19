
import { GoogleGenAI } from "@google/genai";

// Standardized initialization using process.env.API_KEY directly as required by guidelines
const getAiClient = () => {
  if (!process.env.API_KEY) {
    console.warn("API Key not found in process.env.API_KEY");
    return null;
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const expandItemDescription = async (shortDescription: string): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return shortDescription;

  try {
    // Updated to use 'gemini-3-flash-preview' for basic text tasks
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Expand this invoice item description into a professional, detailed line item (keep it under 20 words): "${shortDescription}"`,
    });
    // response.text is a getter, so we access it directly as a property
    return response.text?.trim() || shortDescription;
  } catch (error) {
    console.error("Error expanding description:", error);
    return shortDescription;
  }
};

export const generateInvoiceTerms = async (businessType: string): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "Standard payment terms apply.";

  try {
    // Updated to use 'gemini-3-flash-preview' for basic text tasks
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a concise, professional set of payment terms for a ${businessType} invoice. Max 30 words.`,
    });
    return response.text?.trim() || "Standard payment terms apply.";
  } catch (error) {
    console.error("Error generating terms:", error);
    return "Standard payment terms apply.";
  }
};

export const generateThankYouNote = async (clientName: string): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "Thank you for your business!";

  try {
    // Updated to use 'gemini-3-flash-preview' for basic text tasks
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Write a short, warm, professional thank you note for an invoice to client "${clientName || 'Valued Client'}". Max 1 sentence.`,
    });
    return response.text?.trim() || "Thank you for your business!";
  } catch (error) {
    console.error("Error generating note:", error);
    return "Thank you for your business!";
  }
};
