import type { RawTweet, TweetResult, BookmarkEntry } from './types.js';

/**
 * Parse a TweetResult from X's internal GraphQL API into our RawTweet type.
 */
export function parseTweetResult(result: TweetResult): RawTweet | null {
    if (!result.legacy || !result.core?.user_results?.result?.legacy) {
        return null;
    }

    const legacy = result.legacy;
    const user = result.core.user_results.result;
    const userLegacy = user.legacy!;

    // Extract media URLs
    const mediaUrls = (legacy.entities?.media || [])
        .map(m => m.media_url_https)
        .filter(Boolean);

    // Extract expanded URLs
    const urls = (legacy.entities?.urls || []).map(u => ({
        shortUrl: u.url,
        expandedUrl: u.expanded_url,
    }));

    // Build referenced tweets
    const referencedTweets: RawTweet['referencedTweets'] = [];

    if (result.quoted_status_result?.result) {
        const quoted = parseTweetResult(result.quoted_status_result.result);
        if (quoted) {
            referencedTweets.push({
                type: 'quoted',
                id: quoted.id,
                authorUsername: quoted.authorUsername,
                text: quoted.text,
            });
        }
    }

    if (legacy.retweeted_status_result?.result) {
        const retweeted = parseTweetResult(legacy.retweeted_status_result.result);
        if (retweeted) {
            referencedTweets.push({
                type: 'retweeted',
                id: retweeted.id,
                authorUsername: retweeted.authorUsername,
                text: retweeted.text,
            });
        }
    }

    return {
        id: result.rest_id,
        text: legacy.full_text,
        authorId: user.rest_id || '',
        authorUsername: userLegacy.screen_name,
        authorDisplayName: userLegacy.name,
        conversationId: legacy.conversation_id_str,
        createdAt: legacy.created_at,
        mediaUrls,
        referencedTweets: referencedTweets.length > 0 ? referencedTweets : undefined,
        urls,
    };
}

/**
 * Extract RawTweet[] from a BookmarkTimeline GraphQL response body.
 */
export function parseBookmarkResponse(responseBody: unknown): RawTweet[] {
    const tweets: RawTweet[] = [];

    try {
        const body = responseBody as any;
        const instructions = body?.data?.bookmark_timeline_v2?.timeline?.instructions || [];

        for (const instruction of instructions) {
            if (instruction.type !== 'TimelineAddEntries') continue;

            for (const entry of (instruction.entries || []) as BookmarkEntry[]) {
                const tweetResult = entry.content?.itemContent?.tweet_results?.result;
                if (!tweetResult) continue;

                // Handle TweetWithVisibilityResults wrapper
                const actualResult = tweetResult.__typename === 'TweetWithVisibilityResults'
                    ? (tweetResult as any).tweet
                    : tweetResult;

                const tweet = parseTweetResult(actualResult);
                if (tweet) {
                    tweets.push(tweet);
                }
            }
        }
    } catch {
        // Malformed response — return what we have
    }

    return tweets;
}

/**
 * Extract pagination cursor from bookmark response.
 */
export function extractCursor(responseBody: unknown): string | null {
    try {
        const body = responseBody as any;
        const instructions = body?.data?.bookmark_timeline_v2?.timeline?.instructions || [];

        for (const instruction of instructions) {
            if (instruction.type !== 'TimelineAddEntries') continue;

            for (const entry of (instruction.entries || [])) {
                if (entry.entryId?.startsWith('cursor-bottom')) {
                    return entry.content?.value || null;
                }
            }
        }
    } catch {
        // No cursor found
    }

    return null;
}
