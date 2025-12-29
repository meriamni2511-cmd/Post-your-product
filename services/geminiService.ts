
import { GoogleGenAI, Type } from "@google/genai";
import { PosterStyle, AspectRatio } from "../types";

export const planCampaign = async (productBase64: string): Promise<{
  style: PosterStyle;
  ratio: AspectRatio;
  locationIds: string[];
  reasoning: string;
}> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const base64Data = productBase64.split(',')[1] || productBase64;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: 'image/png',
            },
          },
          {
            text: `Analyze this product image for a marketing campaign. 
            Suggest the best 'style' (minimal, bold, or cinematic), 
            the most appropriate 'aspectRatio' (1:1, 9:16, 16:9, or 3:4), 
            and select exactly 3 'locationIds' from this list: [times-square, london-bus, tokyo-metro, brick-wall, mall-sign].
            Provide a short 'reasoning' for your choice.`
          }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          style: { type: Type.STRING, enum: Object.values(PosterStyle) },
          ratio: { type: Type.STRING, enum: Object.values(AspectRatio) },
          locationIds: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          reasoning: { type: Type.STRING }
        },
        required: ["style", "ratio", "locationIds", "reasoning"]
      }
    }
  });

  return JSON.parse(response.text || '{}');
};

export const generatePosterPlacement = async (
  productBase64: string,
  style: PosterStyle,
  ratio: AspectRatio,
  locationPrompt: string
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Clean the base64 string
  const base64Data = productBase64.split(',')[1] || productBase64;
  
  const prompt = `Create a professional marketing poster using the product shown in the image. 
  The poster should be in a ${style} style. 
  Visualize this poster perfectly placed in the following environment: ${locationPrompt}.
  Ensure realistic lighting integration, correct perspective for the surface, ambient occlusion, and sharp reflections. 
  The product should be the focal point of the ad.
  The poster itself must fit a ${ratio} aspect ratio within the scene.
  Preserve the key details and text clarity of the product.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: 'image/png',
            },
          },
          { text: prompt },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: ratio as any,
        },
      },
    });

    if (response.candidates && response.candidates.length > 0) {
      const candidate = response.candidates[0];
      
      if (candidate.finishReason === 'SAFETY') {
        throw new Error("Safety Filter: The product or scene triggered a policy restriction.");
      }
      
      if (candidate.finishReason === 'RECITATION') {
        throw new Error("Copyright Guard: The model detected a protected brand or pattern in the output.");
      }

      if (candidate.finishReason && candidate.finishReason !== 'STOP') {
        throw new Error(`Synthesis Alert [${candidate.finishReason}]: The model could not finalize the image.`);
      }

      for (const part of candidate.content?.parts || []) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    
    throw new Error("Empty Payload: The vision engine succeeded but failed to render pixels.");
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    if (error.status === 429) {
      throw new Error("Quota Exceeded: Too many concurrent requests. Wait 60s and try again.");
    }

    if (error.status === 400) {
      throw new Error("Invalid Input: The image payload size or format is not supported.");
    }
    
    const message = error.message || "Network Error: Failed to communicate with the synthesis engine.";
    throw new Error(message);
  }
};
