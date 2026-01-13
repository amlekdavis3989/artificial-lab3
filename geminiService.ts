
import { GoogleGenAI, Type } from "@google/genai";
import { TriageResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

const triageSchema = {
  type: Type.OBJECT,
  properties: {
    incident_id: { type: Type.INTEGER },
    severity: { type: Type.STRING, description: "High | Medium | Low" },
    service_name: { type: Type.STRING },
    summary: { type: Type.STRING, description: "Max 12 words" },
    probable_cause: { type: Type.STRING, description: "Max 12 words" },
    recommended_steps: {
      type: Type.ARRAY,
      items: { type: Type.STRING, description: "Max 12 words each" },
      description: "3 to 6 items"
    },
    citations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          doc: { type: Type.STRING },
          chunk_id: { type: Type.STRING }
        },
        required: ["doc", "chunk_id"]
      }
    },
    escalate: { type: Type.BOOLEAN },
    escalation_target: { type: Type.STRING, description: "SRE_ONCALL | DB_ONCALL | SECURITY_ONCALL | NONE" },
    confidence: { type: Type.NUMBER }
  },
  required: [
    "incident_id", "severity", "service_name", "summary", "probable_cause", 
    "recommended_steps", "citations", "escalate", "escalation_target", "confidence"
  ]
};

export async function generateTriage(log: string, context?: string): Promise<TriageResult> {
  const prompt = `
    You are a Chaos Corp Triage Bot. Triage the following incident log.
    ${context ? `Use the following runbook context to ground your response: \n${context}` : 'Generate the response based on the log only.'}
    
    Log:
    ${log}
    
    CRITICAL CONSTRAINTS:
    - summary <= 12 words
    - probable_cause <= 12 words
    - recommended_steps: 3-6 items, each <= 12 words
    - severity must be exactly: High | Medium | Low
    - escalation_target must be: SRE_ONCALL | DB_ONCALL | SECURITY_ONCALL | NONE
    - citations: if you use the runbook, cite it using doc name and a simulated chunk ID (e.g. c01).
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: triageSchema
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    throw new Error("Failed to parse LLM JSON response");
  }
}

export async function parseLogDetails(log: string): Promise<Partial<TriageResult>> {
  const prompt = `
    Extract incident_id, severity, and service_name from this log.
    If missing, use null.
    Log: ${log}
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          incident_id: { type: Type.INTEGER },
          severity: { type: Type.STRING },
          service_name: { type: Type.STRING }
        }
      }
    }
  });

  return JSON.parse(response.text);
}
