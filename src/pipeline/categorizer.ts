import { llmJson } from './llm.js';
import type { NormalizedContent } from './normalizer.js';
import { INITIAL_CATEGORIES } from '../config/categories.js';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface CategorizationResult {
    categoryName: string;
    confidence: number;
    method: 'llm' | 'keyword' | 'fallback';
}

interface LlmCategorizationResponse {
    category: string;
    confidence: number;
}

// ─── Keyword Definitions ─────────────────────────────────────────────────────

export const CATEGORY_KEYWORDS: Record<string, string[]> = {
    'career': ['job', 'resume', 'interview', 'promotion', 'salary', 'career', 'hiring', 'recruiter', 'linkedin'],
    'ai-agentic': ['llm', 'agent', 'prompt', 'claude', 'gpt', 'embedding', 'rag', 'mcp', 'agentic', 'transformer', 'fine-tune'],
    'investing': ['stock', 'market', 'portfolio', 'etf', 'dividend', 'trading', 'hedge', 'options', 'crypto', 'bitcoin'],
    'ai-incomegen': ['side hustle', 'passive income', 'monetize', 'revenue', 'saas', 'freelance', 'automation income'],
    'philosophy': ['stoic', 'philosophy', 'framework', 'mental model', 'epistemology', 'virtue', 'ethics', 'nietzsche'],
    'parenting': ['parenting', 'kids', 'child', 'toddler', 'family', 'school', 'daycare', 'fatherhood', 'motherhood'],
    'neurodivergence': ['adhd', 'autism', 'neurodiverg', 'executive function', 'dopamine', 'hyperfocus', 'stimming'],
    'health': ['fitness', 'nutrition', 'workout', 'sleep', 'mental health', 'wellness', 'exercise', 'diet', 'lifting'],
};

// ─── Keyword Categorizer ─────────────────────────────────────────────────────

/**
 * Keyword-based categorization. Encapsulated — can be replaced with
 * specialized agents or rule engines in the future.
 */
export interface KeywordMatcher {
    match(text: string): CategorizationResult | null;
}

class DefaultKeywordMatcher implements KeywordMatcher {
    match(text: string): CategorizationResult | null {
        const lower = text.toLowerCase();
        let bestCategory: string | null = null;
        let bestCount = 0;

        for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
            let count = 0;
            for (const keyword of keywords) {
                if (lower.includes(keyword)) count++;
            }
            if (count > bestCount) {
                bestCount = count;
                bestCategory = category;
            }
        }

        if (bestCategory && bestCount >= 2) {
            return {
                categoryName: bestCategory,
                confidence: Math.min(0.6 + bestCount * 0.1, 0.9),
                method: 'keyword',
            };
        }

        return null;
    }
}

// ─── LLM Categorizer ────────────────────────────────────────────────────────

function buildCategorizationPrompt(): string {
    const categoryList = INITIAL_CATEGORIES
        .filter(c => c.name !== 'uncategorized')
        .map(c => `- ${c.name}: ${c.description}`)
        .join('\n');

    return `You are a content categorizer. Given a piece of content, classify it into exactly one of these categories:

${categoryList}

Respond with ONLY a JSON object containing:
- "category": the category name (must be one of the names listed above)
- "confidence": a number from 0.0 to 1.0 indicating how confident you are

Example response:
{"category": "ai-agentic", "confidence": 0.92}`;
}

async function llmCategorize(
    content: NormalizedContent,
    model?: string,
): Promise<CategorizationResult | null> {
    try {
        const snippet = `Title: ${content.title}\n\n${content.body.slice(0, 1500)}`;
        const response = await llmJson<LlmCategorizationResponse>(
            buildCategorizationPrompt(),
            snippet,
            { model },
        );

        // Validate the category name exists
        const validNames = INITIAL_CATEGORIES.map(c => c.name);
        if (!validNames.includes(response.category)) {
            return null;
        }

        return {
            categoryName: response.category,
            confidence: response.confidence,
            method: 'llm',
        };
    } catch {
        // LLM call failed — fall through to keyword matching
        return null;
    }
}

// ─── Main Categorizer ────────────────────────────────────────────────────────

let keywordMatcher: KeywordMatcher = new DefaultKeywordMatcher();

/**
 * Replace the keyword matcher implementation.
 */
export function setKeywordMatcher(matcher: KeywordMatcher): void {
    keywordMatcher = matcher;
}

/**
 * Categorize content using two-tier system:
 * 1. LLM classification (if available and confident enough)
 * 2. Keyword matching fallback
 * 3. Uncategorized fallback
 *
 * Confidence threshold is configurable — pass it in or it defaults to 0.7.
 */
export async function categorizeContent(
    content: NormalizedContent,
    options?: { confidenceThreshold?: number; model?: string; skipLlm?: boolean },
): Promise<CategorizationResult> {
    const threshold = options?.confidenceThreshold ?? 0.7;

    // Tier 1: LLM classification
    if (!options?.skipLlm) {
        const llmResult = await llmCategorize(content, options?.model);
        if (llmResult && llmResult.confidence >= threshold) {
            return llmResult;
        }
    }

    // Tier 2: Keyword matching
    const keywordResult = keywordMatcher.match(`${content.title} ${content.body}`);
    if (keywordResult) {
        return keywordResult;
    }

    // Tier 3: Fallback
    return {
        categoryName: 'uncategorized',
        confidence: 0,
        method: 'fallback',
    };
}
