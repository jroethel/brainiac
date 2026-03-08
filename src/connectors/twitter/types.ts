/**
 * Twitter-specific types for raw API data, thread context, and normalization.
 */

// ─── Raw Tweet from Internal GraphQL API ─────────────────────────────────────

export interface RawTweet {
    id: string;
    text: string;
    authorId: string;
    authorUsername: string;
    authorDisplayName: string;
    conversationId: string;
    createdAt: string;
    mediaUrls: string[];
    referencedTweets?: ReferencedTweet[];
    urls: ExpandedUrl[];
    metrics?: TweetMetrics;
}

export interface ReferencedTweet {
    type: 'quoted' | 'retweeted' | 'replied_to';
    id: string;
    authorUsername?: string;
    text?: string;
}

export interface ExpandedUrl {
    shortUrl: string;     // t.co URL
    expandedUrl: string;  // actual URL
    title?: string;
}

export interface TweetMetrics {
    likes: number;
    retweets: number;
    replies: number;
}

// ─── Thread Context ──────────────────────────────────────────────────────────

export interface ThreadContext {
    conversationId: string;
    authorId: string;
    authorUsername: string;
    tweets: RawTweet[];
    isComplete: boolean;
}

// ─── Bookmark API Response (simplified shape) ────────────────────────────────

export interface BookmarkTimelineResponse {
    data?: {
        bookmark_timeline_v2?: {
            timeline?: {
                instructions?: BookmarkInstruction[];
            };
        };
    };
}

export interface BookmarkInstruction {
    type: string;
    entries?: BookmarkEntry[];
}

export interface BookmarkEntry {
    entryId: string;
    sortIndex: string;
    content: {
        entryType: string;
        itemContent?: {
            tweet_results?: {
                result?: TweetResult;
            };
        };
    };
}

export interface TweetResult {
    __typename: string;
    rest_id: string;
    core?: {
        user_results?: {
            result?: {
                legacy?: {
                    screen_name: string;
                    name: string;
                };
                rest_id?: string;
            };
        };
    };
    legacy?: {
        full_text: string;
        conversation_id_str: string;
        created_at: string;
        entities?: {
            media?: Array<{ media_url_https: string; type: string }>;
            urls?: Array<{ url: string; expanded_url: string; display_url: string }>;
        };
        retweeted_status_result?: { result?: TweetResult };
    };
    quoted_status_result?: { result?: TweetResult };
}

// ─── Browser Cookie ──────────────────────────────────────────────────────────

export interface BrowserCookie {
    name: string;
    value: string;
    domain: string;
    path: string;
    expires?: number;
    httpOnly?: boolean;
    secure?: boolean;
    sameSite?: 'Strict' | 'Lax' | 'None';
}
