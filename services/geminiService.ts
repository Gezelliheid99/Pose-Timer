import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY;
// Initialize the client safely; in a real app, handle missing keys gracefully in UI
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

/**
 * Generates a reference image for gesture drawing based on a prompt.
 */
export const generatePoseImage = async (prompt: string): Promise<string | null> => {
  if (!ai) {
    console.error("API Key is missing.");
    return null;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: `Generate a high-quality, full-body reference image for figure drawing practice. Subject: ${prompt}. 
            CRITICAL REQUIREMENTS: 
            1. Anatomically correct human structure and proportions. 
            2. Clear silhouette and dynamic pose. 
            3. Style: Realistic (can be realistic photography or high-end realistic digital art), NOT limited to loose sketches. 
            4. Neutral or simple background to maintain focus on the figure.`,
          },
        ],
      },
      config: {
        imageConfig: {
            aspectRatio: "1:1", // Square is versatile for practice
        },
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            const base64EncodeString = part.inlineData.data;
            return `data:image/png;base64,${base64EncodeString}`;
        }
    }
    return null;
  } catch (error) {
    console.error("Failed to generate pose image:", error);
    return null;
  }
};

/**
 * Generates a batch of pose ideas (text) to then be turned into images if needed,
 * or simply returns a prompt enhancement.
 */
export const enhancePosePrompt = async (basePrompt: string): Promise<string> => {
    if (!ai) return basePrompt;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Create a vivid, single-sentence description for an artistic figure drawing pose based on: "${basePrompt}". Focus on action and anatomy.`,
        });
        return response.text?.trim() || basePrompt;
    } catch (e) {
        return basePrompt;
    }
}