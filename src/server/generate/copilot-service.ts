import { prompt as copilotPrompt } from "@copilot-extensions/preview-sdk";
import { streamText, generateObject } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import type { ZodType } from "zod";

import { SYSTEM_FIRST_PROMPT, SYSTEM_GRAPH_PROMPT } from "./prompts";
import { getModel } from "./model-config";
import type { ReasoningEffort } from "./openai";

/**
 * CopilotService handles all interactions with GitHub Copilot models.
 * It uses the Vercel AI SDK for robust streaming and structured output,
 * while leveraging the Copilot SDK for authentication and extension support.
 */
export class CopilotService {
  private openai;

  constructor(apiKey?: string) {
    const resolvedKey = apiKey || process.env.OPENAI_API_KEY!;
    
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
  } = {}) {
    // If a GitHub token is provided, we could use copilotPrompt.stream here.
    // However, to keep it consistent with the existing streaming UI, 
    // we use streamText with the OpenAI provider.
    return streamText({
      model: this.openai(options.model || getModel("openai")),
      system: SYSTEM_FIRST_PROMPT,
      prompt: `Analyze this repository: \n\n<file_tree>\n${data.file_tree}\n</file_tree>\n\n<readme>\n${data.readme}\n</readme>`,
      maxOutputTokens: options.maxOutputTokens,
      abortSignal: options.signal,
    });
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
  } = {}) {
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
