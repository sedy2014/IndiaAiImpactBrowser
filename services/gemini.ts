
import { GoogleGenAI, Type } from "@google/genai";
import { MOCK_SESSIONS } from "../constants";
import { Session, Speaker } from "../types";
import { SPEAKER_DB } from "../speakerData";

export interface SpeakerBio {
  bio: string;
  linkedin?: string;
  verifiedOrg?: string;
  sources: { title: string; uri: string }[];
}

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  /**
   * Primary method for speaker details. 
   * Checks local SPEAKER_DB first for instant results.
   */
  async getBatchSpeakerDetails(speakers: Speaker[], sessionTitle: string): Promise<Record<string, SpeakerBio>> {
    const results: Record<string, SpeakerBio> = {};
    const missingInDb: Speaker[] = [];

    // 1. Check local database for instant mapping
    speakers.forEach(s => {
      const dbEntry = SPEAKER_DB[s.name];
      if (dbEntry) {
        results[`${s.name}_${s.org}`] = {
          bio: dbEntry.bio,
          linkedin: dbEntry.linkedin,
          verifiedOrg: dbEntry.organization,
          sources: []
        };
      } else {
        missingInDb.push(s);
      }
    });

    // If everything was in the DB, return immediately
    if (missingInDb.length === 0) return results;

    // 2. Fetch missing speakers via AI (only if necessary)
    const speakerList = missingInDb.map(s => `${s.name} (${s.org})`).join(', ');
    const prompt = `Provide professional bios and LinkedIn URLs for these speakers: ${speakerList}. 
    Focus on their work in AI. Return as JSON. If a LinkedIn URL is not found, use "[Linkedin Not available]".`;

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                bio: { type: Type.STRING },
                verifiedOrg: { type: Type.STRING },
                linkedin: { type: Type.STRING }
              },
              required: ["name", "bio"]
            }
          }
        }
      });

      const parsed = JSON.parse(response.text || '[]');
      const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
        ?.filter(chunk => chunk.web)
        ?.map(chunk => ({
          title: chunk.web?.title || 'Source',
          uri: chunk.web?.uri || ''
        })) || [];

      parsed.forEach((item: any) => {
        const original = missingInDb.find(s => s.name.toLowerCase().includes(item.name.toLowerCase()));
        if (original) {
          results[`${original.name}_${original.org}`] = {
            bio: item.bio,
            linkedin: item.linkedin || "[Linkedin Not available]",
            verifiedOrg: item.verifiedOrg || original.org,
            sources: sources.slice(0, 2)
          };
        }
      });

      return results;
    } catch (error) {
      console.error("AI Fallback Error:", error);
      missingInDb.forEach(s => {
        if (!results[`${s.name}_${s.org}`]) {
          results[`${s.name}_${s.org}`] = { 
            bio: "Biography currently being processed...", 
            linkedin: "[Linkedin Not available]",
            sources: [] 
          };
        }
      });
      return results;
    }
  }

  /**
   * Optimized Summit Query:
   * 1. Pre-filters sessions using weighted relevance scoring.
   * 2. Selects top-tier context to minimize tokens while maximizing relevance.
   * 3. Provides structured context to Gemini for precise answers.
   */
  async querySummit(query: string, history: { role: 'user' | 'assistant', content: string }[]) {
    const queryLower = query.toLowerCase();
    const keywords = queryLower.split(/\W+/).filter(k => k.length > 2);
    
    // Calculate relevance scores for each session
    const scoredSessions = MOCK_SESSIONS.map(s => {
      const sessionText = `${s.title} ${s.description} ${s.venue} ${s.speakers.map(sp => sp.name + ' ' + sp.org).join(' ')} ${s.topics.join(' ')}`.toLowerCase();
      let score = 0;
      
      keywords.forEach(keyword => {
        if (sessionText.includes(keyword)) {
          score += 1;
          // Weighted boosts for critical matches
          if (s.title.toLowerCase().includes(keyword)) score += 3;
          if (s.topics.some(t => t.toLowerCase().includes(keyword))) score += 2;
          if (s.speakers.some(sp => sp.name.toLowerCase().includes(keyword))) score += 3;
          if (s.venue.toLowerCase().includes(keyword)) score += 1.5;
        }
      });
      
      return { session: s, score };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score);

    // Dynamic Context Selection:
    // Limit to top 15 most relevant sessions to keep context window clean and focus on high-probability matches.
    const topSessions = scoredSessions.slice(0, 15).map(item => item.session);

    const sessionBriefs = topSessions.map(s => ({
      id: s.id,
      title: s.title,
      time: `${s.startTime}-${s.endTime}`,
      venue: s.venue,
      date: s.date,
      speakers: s.speakers.map(sp => `${sp.name} (${sp.org})`).join(', '),
      type: s.type,
      topics: s.topics
    }));

    const systemInstruction = `
      You are the official India AI Impact Summit 2026 Assistant.
      Your goal is to help attendees find relevant sessions and navigate the summit.
      
      Guidelines:
      - Use ONLY the provided session data to answer.
      - If the user asks for something not in the data, explain that you only have information about the Summit's 120+ sessions.
      - Be professional, concise, and helpful.
      - Return your response as JSON matching the schema.
    `;

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          ...history.slice(-4).map(h => ({ role: h.role, parts: [{ text: h.content }] })),
          { 
            role: 'user', 
            parts: [{ 
              text: `Query: ${query}\n\nRelevant Session Data:\n${JSON.stringify(sessionBriefs)}` 
            }] 
          }
        ],
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              answer: { 
                type: Type.STRING, 
                description: "A natural language answer to the user's question." 
              },
              relevantSessionIds: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "Array of session IDs mentioned or highly relevant to the answer."
              }
            },
            required: ["answer", "relevantSessionIds"]
          }
        }
      });

      const result = JSON.parse(response.text || '{}');
      
      // Map returned IDs back to full session objects, ensuring we only return valid matches.
      const matchedSessions = MOCK_SESSIONS.filter(s => result.relevantSessionIds?.includes(s.id));
      
      // Fallback: If AI didn't pick specific IDs but answer is generic, provide top filtered results.
      const finalSessions = matchedSessions.length > 0 ? matchedSessions : topSessions.slice(0, 5);

      return {
        answer: result.answer || "I found some sessions that might interest you.",
        sessions: finalSessions,
        tokensUsed: 1000 // Approximate usage for 15 briefs + prompt
      };
    } catch (error) {
      console.error("Summit Query Error:", error);
      return { 
        answer: "I'm having trouble searching the database right now. Please try again or browse the sessions manually.", 
        sessions: [], 
        tokensUsed: 0 
      };
    }
  }
}

export const geminiService = new GeminiService();
