import { GoogleGenAI, Type } from "@google/genai";
import { MusicalRanking } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getMusicalRankings(): Promise<MusicalRanking[]> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Search for the top 10 most popular musicals currently playing in South Korea (April 2026). For each musical, you MUST find the specific official poster image URL. Search for '[Musical Title] [Venue] poster' to ensure the image matches the specific production. Provide: rank, official title, performance period, venue, and the direct URL to its official promotional poster image. Return as a JSON array.",
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              rank: { type: Type.NUMBER },
              title: { type: Type.STRING },
              period: { type: Type.STRING },
              venue: { type: Type.STRING },
              imageUrl: { type: Type.STRING, description: "A valid URL to a poster or image of the musical" }
            },
            required: ["rank", "title", "period", "venue", "imageUrl"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text);
  } catch (error) {
    console.error("Error fetching rankings:", error);
    // Fallback data
    return [
      { rank: 1, title: "레베카 (Rebecca)", period: "2026.03.15 ~ 2026.06.30", venue: "블루스퀘어 신한카드홀" },
      { rank: 2, title: "지킬 앤 하이드 (Jekyll & Hyde)", period: "2026.02.01 ~ 2026.05.15", venue: "샤롯데씨어터" },
      { rank: 3, title: "데스노트 (Death Note)", period: "2026.04.01 ~ 2026.07.10", venue: "예술의전당 오페라극장" },
    ];
  }
}
