import type { BrowserContext } from 'playwright';
import { createAuthenticatedContext, ensureCookies, validateSession } from './cookies.js';
import { parseBookmarkResponse, extractCursor } from './parser.js';
import type { RawTweet } from './types.js';
import { eq } from 'drizzle-orm';
import { sources } from '../../storage/schema.js';
import { now } from '../../shared/utils.js';
import type { Db } from '../../storage/db.js';

const BOOKMARKS_URL = 'https://x.com/i/bookmarks';
const GRAPHQL_PATTERN = '**/graphql/*/Bookmarks*';

export interface PollResult {
    tweets: RawTweet[];
    cursor: string | null;
    authExpired: boolean;
}

/**
 * Poll bookmarks from X's internal GraphQL API via Playwright.
 *
 * 1. Load saved cookies (or run interactive login)
 * 2. Navigate to bookmarks page
 * 3. Intercept GraphQL responses
 * 4. Parse tweets from response
 * 5. Update source status
 */
export async function pollBookmarks(
    db: Db,
    options?: { cookiePath?: string; maxTweets?: number },
): Promise<PollResult> {
    const maxTweets = options?.maxTweets ?? 50;

    // Get or create authenticated context
    let context = await createAuthenticatedContext(options?.cookiePath);
    if (!context) {
        // No saved cookies — direct user to setup
        const hasCookies = await ensureCookies(options?.cookiePath);
        if (!hasCookies) {
            return { tweets: [], cursor: null, authExpired: true };
        }
        // Retry after confirming cookies exist
        context = await createAuthenticatedContext(options?.cookiePath);
        if (!context) {
            return { tweets: [], cursor: null, authExpired: true };
        }
    }

    // Validate session
    const isValid = await validateSession(context);
    if (!isValid) {
        updateSourceStatus(db, 'expired', 'Session cookies expired — re-authentication needed');
        await context.browser()?.close();
        return { tweets: [], cursor: null, authExpired: true };
    }

    // Set up GraphQL interception
    const page = await context.newPage();
    const allTweets: RawTweet[] = [];
    let latestCursor: string | null = null;

    // Listen for bookmark API responses
    page.on('response', async (response) => {
        const url = response.url();
        if (!url.includes('/graphql/') || !url.includes('Bookmarks')) return;

        try {
            const body = await response.json();
            const tweets = parseBookmarkResponse(body);
            allTweets.push(...tweets);
            latestCursor = extractCursor(body) || latestCursor;
        } catch {
            // Ignore non-JSON responses
        }
    });

    // Navigate to bookmarks
    try {
        await page.goto(BOOKMARKS_URL, {
            waitUntil: 'networkidle',
            timeout: 30_000,
        });

        // Wait a bit for any lazy-loaded content
        await page.waitForTimeout(2000);

        // Scroll to load more bookmarks if needed
        let scrollAttempts = 0;
        while (allTweets.length < maxTweets && scrollAttempts < 5) {
            const previousCount = allTweets.length;
            await page.evaluate(() => window.scrollBy(0, window.innerHeight * 2));
            await page.waitForTimeout(2000);

            if (allTweets.length === previousCount) break; // No more to load
            scrollAttempts++;
        }
    } catch (error) {
        const msg = error instanceof Error ? error.message : 'Unknown error';
        updateSourceStatus(db, 'error', `Poll failed: ${msg}`);
    }

    await page.close();
    await context.browser()?.close();

    // Update source status on success
    if (allTweets.length > 0) {
        updateSourceStatus(db, 'healthy', null, latestCursor);
    }

    // Trim to max
    const tweets = allTweets.slice(0, maxTweets);

    return { tweets, cursor: latestCursor, authExpired: false };
}

/**
 * Update the Twitter source record with current status.
 */
function updateSourceStatus(
    db: Db,
    status: 'healthy' | 'error' | 'expired',
    errorMessage?: string | null,
    cursor?: string | null,
): void {
    try {
        const existing = db
            .select()
            .from(sources)
            .where(eq(sources.platform, 'twitter'))
            .get();

        if (existing) {
            const updates: Record<string, unknown> = {
                status,
                errorMessage: errorMessage ?? null,
            };
            if (status === 'healthy') {
                updates.lastSyncAt = now();
            }
            if (cursor !== undefined) {
                updates.syncCursor = cursor;
            }
            db.update(sources)
                .set(updates)
                .where(eq(sources.platform, 'twitter'))
                .run();
        }
    } catch {
        // Non-critical — don't fail the poll for status updates
    }
}
