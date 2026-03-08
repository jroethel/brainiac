import Anthropic from '@anthropic-ai/sdk';
import { config } from 'dotenv';

// Load .env
config();

let client: Anthropic | null = null;

/**
 * Get the Anthropic-compatible LLM client (z.ai proxy).
 * Lazily initialized on first call.
 */
export function getLlmClient(): Anthropic {
    if (!client) {
        const apiKey = process.env.ANTHROPIC_AUTH_TOKEN;
        const baseURL = process.env.ANTHROPIC_BASE_URL;

        if (!apiKey || apiKey === 'your_api_key_here') {
            throw new Error(
                'ANTHROPIC_AUTH_TOKEN not set. Update your .env file with your z.ai API key.'
            );
        }

        client = new Anthropic({
            apiKey,
            baseURL: baseURL || undefined,
        });
    }

    return client;
}

/**
 * Send a structured prompt to the LLM and get a text response.
 */
export async function llmComplete(
    systemPrompt: string,
    userMessage: string,
    options?: { model?: string; maxTokens?: number }
): Promise<string> {
    const llm = getLlmClient();
    const model = options?.model || process.env.LLM_CATEGORIZER_MODEL || 'glm-4.5-air';
    const maxTokens = options?.maxTokens || 1024;

    const response = await llm.messages.create({
        model,
        max_tokens: maxTokens,
        system: systemPrompt,
        messages: [{ role: 'user', content: userMessage }],
    });

    // Extract text from response
    const textBlock = response.content.find(block => block.type === 'text');
    if (!textBlock || textBlock.type !== 'text') {
        throw new Error('LLM returned no text content');
    }
    return textBlock.text;
}

/**
 * Send a prompt expecting JSON back. Parses the response.
 */
export async function llmJson<T>(
    systemPrompt: string,
    userMessage: string,
    options?: { model?: string; maxTokens?: number }
): Promise<T> {
    const text = await llmComplete(systemPrompt, userMessage, options);

    // Extract JSON from response (may be wrapped in ```json blocks)
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
        throw new Error(`LLM response is not valid JSON: ${text.slice(0, 200)}`);
    }

    const jsonStr = jsonMatch[1] || jsonMatch[0];
    return JSON.parse(jsonStr) as T;
}
