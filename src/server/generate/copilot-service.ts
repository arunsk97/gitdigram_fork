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

    // Execute using GitHub Copilot SDK if token is provided
    if (options.token) {
      const { stream } = await copilotPrompt.stream(`${SYSTEM_FIRST_PROMPT}\n\n${prompt}`, {
        token: options.token,
        model: options.model || getModel("copilot"),
      });

      // Convert Uint8Array stream to string stream
      const decoder = new TextDecoder();
      const stringStream = (async function* () {
        const reader = stream.getReader();
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            yield decoder.decode(value);
          }
        } finally {
          reader.releaseLock();
        }
      })();
      
      return {
        textStream: stringStream,
        usage: Promise.resolve({
          inputTokens: 0,
          outputTokens: 0,
          totalTokens: 0,
        }),
      };
    }

    // Local dev fallback using Vercel AI SDK (only if no token)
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
    const prompt = `Use the following analysis and repository structure to generate a graph represented as a JSON object matching the '${schemaName}' schema. 

Analysis:
${data.explanation}

Repository:
<file_tree>
${data.file_tree}
</file_tree>

Additional Context:
Owner: ${data.repo_owner}
Name: ${data.repo_name}
${data.previous_graph ? `\nPrevious Graph:\n${data.previous_graph}` : ""}
${data.validation_feedback ? `\nValidation Feedback:\n${data.validation_feedback}` : ""}

IMPORTANT: Return ONLY valid JSON that strictly adheres to the schema. Do not include any explanations or markdown formatting.`;

    // Execute using GitHub Copilot SDK if token is provided
    if (options.token) {
      const { stream } = await copilotPrompt.stream(`${SYSTEM_GRAPH_PROMPT}\n\n${prompt}`, {
        token: options.token,
        model: options.model || getModel("copilot"),
      });

      // Collect the stream into a full string for parsing
      let fullText = "";
      const decoder = new TextDecoder();
      const reader = stream.getReader();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          fullText += decoder.decode(value);
        }
      } finally {
        reader.releaseLock();
      }

      // Parse and validate with Zod
      try {
        const jsonMatch = fullText.match(/\{[\s\S]*\}/);
        const jsonText = jsonMatch ? jsonMatch[0] : fullText;
        const parsed = JSON.parse(jsonText);
        const validated = schema.parse(parsed);

        return {
          object: validated,
          rawText: fullText,
          usage: {
            inputTokens: 0,
            outputTokens: 0,
            totalTokens: 0,
          },
        };
      } catch (error) {
        console.error("Failed to parse Copilot SDK structured output:", error);
        throw new Error(`GitHub Copilot failed to generate a valid graph. ${error instanceof Error ? error.message : ""}`);
      }
    }

    // Local dev fallback using Vercel AI SDK generateObject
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
