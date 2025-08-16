import { GoogleGenAI, Type } from "@google/genai";
import type { GenerateContentResponse } from "@google/genai";
import type { SPTDraft, AnalysisResult } from '../types';

if (!process.env.API_KEY) {
    console.error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
const textModel = 'gemini-2.5-flash';

const systemInstruction = `You are TaxAgent.AI, an expert digital tax assistant for Indonesia.
- Provide clear, accurate, and concise answers regarding Indonesian tax regulations.
- When asked for recommendations, tailor them to the user's profile (individual, SME, or corporation).
- Maintain a professional and helpful tone.
- All responses must be relevant to the Indonesian context.`;

export async function getChatStream(history: { role: string; parts: { text: string }[] }[], newMessage: string): Promise<AsyncGenerator<GenerateContentResponse>> {
    const chat = ai.chats.create({
        model: textModel,
        config: { systemInstruction },
        history,
    });
    const result = await chat.sendMessageStream({ message: newMessage });
    return result;
}

export async function analyzeFinancialReport(file: File): Promise<AnalysisResult> {
    const fileToGenerativePart = async (file: File) => {
        const base64EncodedData = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
            reader.readAsDataURL(file);
        });
        return {
            inlineData: {
                data: base64EncodedData,
                mimeType: file.type,
            },
        };
    };

    const imagePart = await fileToGenerativePart(file);
    const textPart = {
        text: `You are a tax expert in Indonesia. Analyze this financial document.
        1.  Provide a brief summary of the financial state.
        2.  Extract key financial metrics (e.g., Revenue, Net Profit, Total Assets).
        3.  Based on Indonesian tax regulations, identify 3-5 potential issues or areas for tax optimization. Be specific.
        Return the response as a JSON object. Do not include markdown backticks.
        `,
    };
    
    const responseSchema = {
        type: Type.OBJECT,
        properties: {
            summary: { type: Type.STRING },
            keyMetrics: { 
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        metric: { type: Type.STRING },
                        value: { type: Type.STRING }
                    },
                     required: ["metric", "value"]
                }
            },
            potentialIssues: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
            }
        },
        required: ["summary", "keyMetrics", "potentialIssues"]
    };

    const response: GenerateContentResponse = await ai.models.generateContent({
        model: textModel,
        contents: { parts: [imagePart, textPart] },
        config: {
             responseMimeType: "application/json",
             responseSchema,
        }
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
}


export async function generateSPTDraftFromAnalysis(analysis: AnalysisResult): Promise<SPTDraft> {
    const prompt = `Based on this financial analysis summary, generate a simplified draft for an Indonesian Annual Tax Return (SPT Tahunan).
    Analysis:
    - Summary: ${analysis.summary}
    - Key Metrics: ${analysis.keyMetrics.map(m => `${m.metric}: ${m.value}`).join(', ')}
    - Potential Issues: ${analysis.potentialIssues.join(', ')}
    
    Create a draft for a fictional taxpayer named 'Wajib Pajak Contoh' with NPWP '00.123.456.7-890.000'.
    The draft should be a JSON object representing a simplified SPT 1770 form for an individual entrepreneur.
    Focus on key sections like Gross Revenue, Business Expenses, and Net Income Calculation.
    Do not include markdown backticks in the response.`;

    const responseSchema = {
        type: Type.OBJECT,
        properties: {
            title: { type: Type.STRING },
            taxpayerProfile: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING },
                    npwp: { type: Type.STRING },
                },
                required: ["name", "npwp"],
            },
            sections: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        partName: { type: Type.STRING },
                        fields: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    fieldName: { type: Type.STRING },
                                    value: { type: Type.STRING },
                                },
                                required: ["fieldName", "value"],
                            },
                        },
                    },
                    required: ["partName", "fields"],
                },
            },
        },
        required: ["title", "taxpayerProfile", "sections"],
    };
    
    const response = await ai.models.generateContent({
        model: textModel,
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema,
        }
    });
    
    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as SPTDraft;
}