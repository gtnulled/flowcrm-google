import { Injectable } from '@angular/core';
import { GoogleGenAI } from "@google/genai";

@Injectable({
  providedIn: 'root'
})
export class AiService {
  private ai: GoogleGenAI | null = null;

  constructor() {
    // Initialize Gemini API
    // Safe access to process.env to prevent ReferenceErrors in some environments
    try {
      let apiKey = '';
      if (typeof process !== 'undefined' && process.env) {
        apiKey = process.env['API_KEY'] || '';
      }
      
      if (apiKey) {
        this.ai = new GoogleGenAI({ apiKey: apiKey });
      } else {
        console.warn("API Key not found.");
      }
    } catch (e) {
      console.error("Error initializing GoogleGenAI:", e);
    }
  }

  async generateReply(history: string): Promise<string> {
    if (!this.ai) return "Erro: API Key não configurada ou inválida.";

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Você é um assistente de atendimento inteligente do FlowBot CRM.
        Responda à última mensagem do cliente com base no histórico abaixo.
        Seja cordial, profissional e breve (máximo 2 frases).

        Histórico da conversa:
        ${history}

        Sua resposta:`,
      });
      return response.text || "Não foi possível gerar uma resposta.";
    } catch (e) {
      console.error("AI Generation Error:", e);
      return "Erro ao comunicar com a IA.";
    }
  }

  async generateFlowSuggestion(prompt: string): Promise<string> {
     if (!this.ai) return "[]";

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Crie uma estrutura JSON simplificada para um fluxo de chatbot baseada nesta descrição: "${prompt}".
        Retorne APENAS um JSON array de objetos node. Exemplo: [{"id": "1", "type": "message", "label": "Boas vindas", "content": "Olá", "x": 100, "y": 100}].
        NÃO use markdown.`,
      });
      
      let text = response.text || "[]";
      // Sanitize response: remove markdown code blocks if present
      text = text.replace(/```json/g, '').replace(/```/g, '').trim();
      
      return text;
    } catch (e) {
      console.error("Flow Suggestion Error:", e);
      return "[]";
    }
  }
}