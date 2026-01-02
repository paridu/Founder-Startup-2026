
import { GoogleGenAI, GenerateContentResponse, Chat } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";

const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
};

export class CoFounderService {
  private chat: Chat | null = null;

  async initChat(initialPrompt: string) {
    const ai = getAIClient();
    this.chat = ai.chats.create({
      model: 'gemini-3-pro-preview',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.8,
        tools: [{ googleSearch: {} }]
      },
    });
    return await this.chat.sendMessage({ message: initialPrompt });
  }

  async sendMessage(message: string): Promise<GenerateContentResponse> {
    if (!this.chat) {
      throw new Error("Chat not initialized");
    }
    return await this.chat.sendMessage({ message });
  }

  async generateImage(prompt: string): Promise<string | undefined> {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: `Generate a high-quality professional minimalist 3D conceptual visual representation for this startup idea or article content: ${prompt}. The image should be clean, modern, and suitable for a SaaS landing page.` }]
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9"
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return undefined;
  }

  async sendMessageStream(message: string) {
    if (!this.chat) {
      throw new Error("Chat not initialized");
    }
    return await this.chat.sendMessageStream({ message });
  }
}

export const coFounderService = new CoFounderService();
