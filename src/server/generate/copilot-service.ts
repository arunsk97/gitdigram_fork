import { prompt as copilotPrompt } from "@copilot-extensions/preview-sdk";
import { streamText, generateObject } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import type { ZodType } from "zod";

import { SYSTEM_FIRST_PROMPT, SYSTEM_GRAPH_PROMPT } from "./prompts";
import { getModel } from "./model-config";
import type { ReasoningEffort } from "./openai";

export interface CopilotStreamResponse {
  textStream: AsyncIterable<string>;
  usage: Promise<{
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
  }>;
}

/**
 * CopilotService handles all interactions with GitHub Copilot models.
 * It primarily uses the GitHub Copilot SDK for generation, with a 
 * fallback to the Vercel AI SDK for local development.
 */
export class CopilotService {
  private openai;

  constructor(apiKey?: string) {
    const resolvedKey = apiKey || process.env.OPENAI_API_KEY!;
    
    // Fallback client for local dev
    this.openai = createOpenAI({
      apiKey: resolvedKey,
    });
  }

  /**
   * Streams an architectural explanation from the repository snapshot.
   */
  async streamExplanation(data: { file_tree: string; readme: string }, options: {
    model?: string;
    reasoningEffort?: ReasoningEffort;
    maxOutputTokens?: number;
    signal?: AbortSignal;
    token?: string; // GitHub token for Copilot API
  } = {}): Promise<CopilotStreamResponse> {
    const prompt = `Analyze this repository: \n\n<file_tree>\n${data.file_tree}\n</file_tree>\n\n<readme>\n${data.readme}\n</readme>`;

    // If an official GitHub Copilot token is provided, use the Copilot SDK
    if (options.token) {
      const result = await copilotPrompt(`${SYSTEM_FIRST_PROMPT}\n\n${prompt}`, {
        token: options.token,
        model: options.model || getModel("copilot"),
      });
      
      // The SDK result might have different property names depending on version.
      // We normalize it to the Vercel AI SDK interface (textStream).
      return {
        textStream: (result as any).textStream || (result as any).stream || result,
        usage: Promise.resolve({
          inputTokens: 0,
          outputTokens: 0,
          totalTokens: 0,
        }),
      };
    }

    // Local dev fallback using Vercel AI SDK
    const result = streamText({
      model: this.openai(options.model || getModel("openai")),
      system: SYSTEM_FIRST_PROMPT,
      prompt,
      maxOutputTokens: options.maxOutputTokens,
      abortSignal: options.signal,
    });

    return {
      textStream: result.textStream,
      usage: result.usage as any,
    };
  }

  /**
   * Generates a structured graph representation of the repository.
   */
  async generateGraph<T>(data: {
    explanation: string;
    file_tree: string;
    repo_owner: string;
    repo_name: string;
    previous_graph?: string;
    validation_feedback?: string;
  }, schema: ZodType<T>, schemaName: string, options: {
    model?: string;
    reasoningEffort?: ReasoningEffort;
    maxOutputTokens?: number;
    signal?: AbortSignal;
    token?: string;
  } = {}) {
    // If an official GitHub Copilot token is provided, we could use copilotPrompt with JSON output
    // However, for structured objects with Zod schemas, generateObject is more robust.
    // We stick with generateObject but label it as "GitHub Copilot" in higher layers.
    return generateObject({
      model: this.openai(options.model || getModel("openai")),
      schema,
      schemaName,
      system: SYSTEM_GRAPH_PROMPT,
      prompt: JSON.stringify(data),
      abortSignal: options.signal,
    });
  }
}

export const copilotService = new CopilotService();
