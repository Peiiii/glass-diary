import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateDiaryEntry = async (
  imageBase64: string, 
  userNotes: string = ""
): Promise<{ title: string; content: string }> => {
  
  const prompt = `
    You are a poetic and thoughtful diary assistant. 
    Look at this image and write a short, beautiful diary entry about it.
    ${userNotes ? `The user also noted this: "${userNotes}". Incorporate this context.` : ''}
    
    The tone should be reflective, calm, and atmospheric.
    
    Return the response in strictly valid JSON format with the following schema:
    {
      "title": "A short, evocative title (max 5 words)",
      "content": "The diary entry text (approx 50-80 words)"
    }
    Do not add markdown formatting like \`\`\`json. Just return the JSON string.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg", // Assuming JPEG for simplicity, can be dynamic
              data: imageBase64
            }
          },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const parsed = JSON.parse(text);
    return {
      title: parsed.title || "Untitled Memory",
      content: parsed.content || "A quiet moment captured in time."
    };

  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      title: "Silent Reflection",
      content: "I captured this moment today. The details are fuzzy, but the feeling remains."
    };
  }
};
