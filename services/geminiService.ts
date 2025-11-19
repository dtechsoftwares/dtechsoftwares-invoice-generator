import { GoogleGenAI } from "@google/genai";

const getAiClient = () => {
  try {
    // Safely access process.env to avoid crashes in environments where it might be undefined initially
    const apiKey = typeof process !== 'undefined' ? process.env.API_KEY : undefined;
    
    if (!apiKey) {
      console.warn("API Key not found");
      return null;
    }
    return new GoogleGenAI({ apiKey });
  } catch (error) {
    console.error("Error initializing AI client:", error);
    return null;
  }
};

export const expandItemDescription = async (shortDescription: string): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return shortDescription;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Expand this invoice item description into a professional, detailed line item (keep it under 20 words): "${shortDescription}"`,
    });
    return response.text.trim() || shortDescription;
  } catch (error) {
    console.error("Error expanding description:", error);
    return shortDescription;
  }
};

export const generateInvoiceTerms = async (businessType: string): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "Standard payment terms apply.";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a concise, professional set of payment terms for a ${businessType} invoice. Max 30 words.`,
    });
    return response.text.trim() || "Standard payment terms apply.";
  } catch (error) {
    console.error("Error generating terms:", error);
    return "Standard payment terms apply.";
  }
};

export const generateThankYouNote = async (clientName: string): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "Thank you for your business!";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Write a short, warm, professional thank you note for an invoice to client "${clientName || 'Valued Client'}". Max 1 sentence.`,
    });
    return response.text.trim() || "Thank you for your business!";
  } catch (error) {
    console.error("Error generating note:", error);
    return "Thank you for your business!";
  }
};