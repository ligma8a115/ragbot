
import { GoogleGenAI, Type } from "@google/genai";
import type { ResumeData, MatchResult, MatchExplanation } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const parseResume = async (file: File): Promise<ResumeData | null> => {
    try {
        const imagePart = await fileToGenerativePart(file);
        const prompt = `You are an expert resume parser. Analyze the provided resume image and extract the following information in a strict JSON format. Do not include any explanatory text, comments, or markdown formatting outside of the JSON object. The entire output must be only the JSON.

        JSON schema:
        {
            "name": "string",
            "email": "string",
            "phone": "string",
            "summary": "string",
            "experience": [{ "title": "string", "company": "string", "duration": "string", "responsibilities": ["string"] }],
            "education": [{ "degree": "string", "school": "string", "duration": "string" }],
            "skills": ["string"]
        }
        `;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, { text: prompt }] },
            config: {
                responseMimeType: "application/json",
            }
        });

        const parsedJson = JSON.parse(response.text);
        return { ...parsedJson, fileName: file.name };

    } catch (error) {
        console.error("Error parsing resume:", error);
        return null;
    }
};

export const matchResumeToJob = async (resumeData: ResumeData, jobDescription: string): Promise<MatchResult | null> => {
    try {
        const prompt = `You are the 'Smart Recruit' AI job matching system. Given the following resume data (in JSON) and a job description, perform a detailed analysis. Provide a match score from 0 to 100 and a detailed explanation. The explanation should cover semantic matches in experience, skill alignment, and structural fit based on career progression. Format your response as a single JSON object. Do not include any explanatory text, comments, or markdown formatting outside of the JSON object.

        Resume Data:
        ${JSON.stringify(resumeData)}

        Job Description:
        ${jobDescription}
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        score: { type: Type.NUMBER, description: "The match score from 0 to 100." },
                        explanation: {
                            type: Type.OBJECT,
                            properties: {
                                strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Positive aspects of the candidate's profile for this role." },
                                weaknesses: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Areas where the candidate might not be a strong fit." },
                                summary: { type: Type.STRING, description: "A concise summary of the overall match." }
                            },
                            required: ["strengths", "weaknesses", "summary"]
                        }
                    },
                    required: ["score", "explanation"]
                }
            }
        });
        
        const result: { score: number; explanation: MatchExplanation } = JSON.parse(response.text);

        return {
            resume: resumeData,
            ...result
        };
    } catch (error) {
        console.error("Error matching resume:", error);
        return null;
    }
};

export const chatWithRAG = async (history: { role: string; parts: { text: string }[] }[], query: string, resumeContext?: ResumeData) => {
    try {
        let systemInstruction = "You are a helpful and expert recruitment assistant. When asked to verify claims, use your web search tool to find supporting evidence. Always cite your sources.";
        
        if (resumeContext) {
            systemInstruction += `\n\nYou are currently discussing the resume of ${resumeContext.name}. Here is their resume data for context:\n${JSON.stringify(resumeContext, null, 2)}`;
        }

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: [...history, { role: 'user', parts: [{ text: query }] }],
            config: {
                tools: [{ googleSearch: {} }],
                systemInstruction: systemInstruction,
            },
        });
        
        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
        const sources = groundingChunks?.map((chunk) => ({
            uri: chunk.web?.uri || '',
            title: chunk.web?.title || 'Untitled',
        }))?.filter(source => source.uri);

        return { text: response.text, sources: sources || [] };

    } catch (error) {
        console.error("Error in RAG chat:", error);
        return { text: "Sorry, I encountered an error. Please try again.", sources: [] };
    }
};
