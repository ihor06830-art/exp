// Blueprint references: javascript_openai, javascript_anthropic, javascript_gemini
// The newest OpenAI model is "gpt-5" which was released August 7, 2025
// The newest Anthropic model is "claude-sonnet-4-20250514"
// The newest Gemini model is "gemini-2.5-flash"

import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";
import { GoogleGenAI } from "@google/genai";
import type { AiConfig } from "@shared/schema";

export interface AIResponse {
  content: string;
  model: string;
}

export class AIService {
  private openai: OpenAI | null = null;
  private anthropic: Anthropic | null = null;
  private gemini: GoogleGenAI | null = null;

  constructor() {
    // Initialize clients if API keys are available
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    }
    if (process.env.ANTHROPIC_API_KEY) {
      this.anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    }
    if (process.env.GEMINI_API_KEY) {
      this.gemini = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
  }

  async chat(
    messages: Array<{ role: string; content: string }>,
    config: AiConfig
  ): Promise<AIResponse> {
    const systemPrompt = config.systemPrompt || "Вы - полезный AI-ассистент.";
    
    switch (config.model) {
      case 'openai':
        return await this.chatOpenAI(messages, config, systemPrompt);
      case 'anthropic':
        return await this.chatAnthropic(messages, config, systemPrompt);
      case 'gemini':
        return await this.chatGemini(messages, config, systemPrompt);
      default:
        throw new Error(`Неподдерживаемая модель: ${config.model}`);
    }
  }

  private async chatOpenAI(
    messages: Array<{ role: string; content: string }>,
    config: AiConfig,
    systemPrompt: string
  ): Promise<AIResponse> {
    if (!this.openai) {
      throw new Error('OpenAI API ключ не настроен');
    }

    const formattedMessages: any[] = [
      { role: 'system', content: systemPrompt },
      ...messages.map(m => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.content
      }))
    ];

    const response = await this.openai.chat.completions.create({
      model: config.modelName || 'gpt-5',
      messages: formattedMessages,
      max_completion_tokens: config.maxTokens || 2048,
    });

    return {
      content: response.choices[0].message.content || '',
      model: 'OpenAI GPT-5',
    };
  }

  private async chatAnthropic(
    messages: Array<{ role: string; content: string }>,
    config: AiConfig,
    systemPrompt: string
  ): Promise<AIResponse> {
    if (!this.anthropic) {
      throw new Error('Anthropic API ключ не настроен');
    }

    const formattedMessages = messages.map(m => ({
      role: m.role === 'user' ? 'user' as const : 'assistant' as const,
      content: m.content
    }));

    const response = await this.anthropic.messages.create({
      model: config.modelName || 'claude-sonnet-4-20250514',
      system: systemPrompt,
      max_tokens: config.maxTokens || 2048,
      messages: formattedMessages,
    });

    const content = response.content[0];
    return {
      content: content.type === 'text' ? content.text : '',
      model: 'Anthropic Claude Sonnet 4',
    };
  }

  private async chatGemini(
    messages: Array<{ role: string; content: string }>,
    config: AiConfig,
    systemPrompt: string
  ): Promise<AIResponse> {
    if (!this.gemini) {
      throw new Error('Gemini API ключ не настроен');
    }

    // Gemini expects a single prompt string for simple cases
    const conversationHistory = messages.map(m => 
      `${m.role === 'user' ? 'Пользователь' : 'Ассистент'}: ${m.content}`
    ).join('\n\n');

    const fullPrompt = `${systemPrompt}\n\n${conversationHistory}\n\nАссистент:`;

    const response = await this.gemini.models.generateContent({
      model: config.modelName || 'gemini-2.5-flash',
      contents: fullPrompt,
    });

    return {
      content: response.text || '',
      model: 'Google Gemini 2.5 Flash',
    };
  }

  isModelAvailable(model: string): boolean {
    switch (model) {
      case 'openai':
        return this.openai !== null;
      case 'anthropic':
        return this.anthropic !== null;
      case 'gemini':
        return this.gemini !== null;
      default:
        return false;
    }
  }

  getAvailableModels(): string[] {
    const available = [];
    if (this.openai) available.push('openai');
    if (this.anthropic) available.push('anthropic');
    if (this.gemini) available.push('gemini');
    return available;
  }
}

export const aiService = new AIService();
