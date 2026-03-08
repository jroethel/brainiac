/**
 * Bot-own-account DM poller — STUB.
 *
 * This module will poll DMs on the bot's own X account for tweet URLs.
 * Requires a secondary X account to be created for the bot.
 *
 * ## Setup Instructions
 *
 * 1. Create a new X account for the bot (e.g., @brainiac_bot)
 * 2. Run the login flow: `npx tsx src/connectors/twitter/dm-login.ts`
 *    This opens Playwright, you log in as the bot account, cookies are saved
 * 3. Configure the bot cookie path in .env:
 *    BOT_TWITTER_COOKIE_PATH=./data/bot-twitter-cookies.json
 * 4. From your main account, DM a tweet URL to @brainiac_bot
 * 5. The DM poller picks it up and feeds through the pipeline
 *
 * ## How It Will Work
 *
 * 1. Load bot account cookies (same flow as main account)
 * 2. Navigate to DMs via Playwright
 * 3. Intercept DM GraphQL responses
 * 4. Extract tweet URLs from message text
 * 5. Feed each URL through processContent()
 * 6. Optionally reply with confirmation
 */

const TWEET_URL_REGEX = /https?:\/\/(x\.com|twitter\.com)\/\w+\/status\/\d+/g;

/**
 * Extract tweet URLs from a DM message text.
 */
export function extractTweetUrls(message: string): string[] {
    return [...message.matchAll(TWEET_URL_REGEX)].map(m => m[0]);
}

/**
 * Placeholder for future DM polling implementation.
 * Will use the same Playwright infrastructure as the bookmark poller.
 */
export async function pollDMs(): Promise<void> {
    console.log('⏳ Bot DM poller not yet implemented — create a bot X account first.');
    console.log('   See src/connectors/twitter/dm-poller.ts for setup instructions.');
}
