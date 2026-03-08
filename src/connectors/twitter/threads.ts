import type { RawTweet, ThreadContext } from './types.js';

const MAX_THREAD_DEPTH = 25;

/**
 * Group tweets by conversation_id and author to reconstruct threads.
 *
 * A thread = multiple tweets with the same conversation_id AND same author.
 * Single tweets or conversations with different authors are not threads.
 */
export function reconstructThreads(tweets: RawTweet[]): {
    threads: ThreadContext[];
    standalone: RawTweet[];
} {
    // Group by conversation_id
    const byConversation = new Map<string, RawTweet[]>();
    for (const tweet of tweets) {
        const key = tweet.conversationId;
        if (!byConversation.has(key)) {
            byConversation.set(key, []);
        }
        byConversation.get(key)!.push(tweet);
    }

    const threads: ThreadContext[] = [];
    const standalone: RawTweet[] = [];

    for (const [conversationId, group] of byConversation.entries()) {
        // Only consider it a thread if same author and multiple tweets
        const authorId = group[0].authorId;
        const sameAuthor = group.filter(t => t.authorId === authorId);

        if (sameAuthor.length >= 2) {
            // Sort by creation date
            const sorted = sameAuthor.sort(
                (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            );

            // Apply depth limit
            const limited = sorted.slice(0, MAX_THREAD_DEPTH);

            threads.push({
                conversationId,
                authorId,
                authorUsername: group[0].authorUsername,
                tweets: limited,
                isComplete: limited.length === sorted.length,
            });

            // Any tweets from other authors in the same conversation are standalone
            const otherAuthors = group.filter(t => t.authorId !== authorId);
            standalone.push(...otherAuthors);
        } else {
            // Single tweet or multi-author conversation — all standalone
            standalone.push(...group);
        }
    }

    return { threads, standalone };
}
