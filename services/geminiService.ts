import { GoogleGenAI } from "@google/genai";
import type { Schema } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const fileToGenerativePart = (file: File) => {
  return new Promise<{ mimeType: string; data: string }>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        return reject(new Error('Failed to read file as base64 string.'));
      }
      // result is "data:mime/type;base64,..."
      const parts = reader.result.split(';base64,');
      const mimeType = parts[0].split(':')[1];
      const data = parts[1];
      resolve({ mimeType, data });
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

export const extractDataFromPdf = async <T,>(
  file: File,
  schema: Schema,
  prompt: string
): Promise<T | null> => {
  const timerLabel = `[Gemini Service] API call for ${file.name}`;
  console.log(`[Gemini Service] 🧠 Starting data extraction for: ${file.name}. This can take a moment...`);
  console.time(timerLabel);

  try {
    const imagePart = await fileToGenerativePart(file);

    const fullPrompt = `You are an expert data extraction AI. Your task is to act as a data parser. ${prompt}. Please extract the information from the provided PDF document. Follow the extraction rules: parse page by page, apply OCR if scanned, normalize part numbers to uppercase and strip spaces/hyphens. Include a page_span (1-based page numbers) and a confidence score between 0 and 1 for each extracted item. Omit any unknown fields; do not guess. Additionally, extract any text from the document's header and footer, or any other miscellaneous notes, and place them in the 'header_notes' and 'footer_notes' arrays respectively, maintaining the original content. Respond with only the JSON object.`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: { 
            parts: [
                { text: fullPrompt },
                { inlineData: imagePart }
            ] 
        },
        config: {
            responseMimeType: "application/json",
            responseSchema: schema,
        },
    });

    console.timeEnd(timerLabel); // End timer after successful API response

    const jsonText = response.text.trim();

    if (!jsonText) {
      console.warn(`[Gemini Service] Received an empty JSON response for: ${file.name}`);
      throw new Error("Received an empty response from the API.");
    }
    
    const parsedData = JSON.parse(jsonText) as T;
    console.log(`[Gemini Service] ✅ Successfully parsed JSON for: ${file.name}`);
    return parsedData;

  } catch (error) {
    console.timeEnd(timerLabel); // Also end timer on error
    console.error(`[Gemini Service] ⛔ Error extracting data from ${file.name}:`, error);
    let errorMessage = `Failed to process ${file.name}.`;
    if (error instanceof Error) {
        errorMessage = `API Error for ${file.name}: ${error.message}`;
    }
    throw new Error(errorMessage);
  }
};
