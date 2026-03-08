import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { chromium, type BrowserContext } from 'playwright';
import type { BrowserCookie } from './types.js';

const DEFAULT_COOKIE_PATH = './data/twitter-cookies.json';
const X_BASE_URL = 'https://x.com';

/**
 * Load saved cookies from disk.
 */
export function loadCookies(path: string = DEFAULT_COOKIE_PATH): BrowserCookie[] | null {
    if (!existsSync(path)) return null;
    try {
        const raw = readFileSync(path, 'utf-8');
        return JSON.parse(raw) as BrowserCookie[];
    } catch {
        return null;
    }
}

/**
 * Save cookies to disk.
 */
export function saveCookies(cookies: BrowserCookie[], path: string = DEFAULT_COOKIE_PATH): void {
    const dir = dirname(path);
    mkdirSync(dir, { recursive: true });
    writeFileSync(path, JSON.stringify(cookies, null, 2));
}

/**
 * Launch Playwright, open X login page, wait for user to log in,
 * then save cookies. Returns the browser context for immediate use.
 *
 * This is the interactive login flow — user logs in manually in the browser.
 */
export async function interactiveLogin(
    cookiePath: string = DEFAULT_COOKIE_PATH,
): Promise<{ context: BrowserContext; cookies: BrowserCookie[] }> {
    console.log('🔐 Opening X login page — please log in manually...');

    const browser = await chromium.launch({ headless: false });
    const context = await browser.newContext({
        viewport: { width: 1280, height: 720 },
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    });

    const page = await context.newPage();
    await page.goto(`${X_BASE_URL}/login`);

    // Wait for the user to complete login — detected when we land on the home page
    console.log('⏳ Waiting for login to complete (navigate to home feed)...');
    await page.waitForURL('**/home', { timeout: 300_000 }); // 5 minute timeout

    // Extract cookies
    const rawCookies = await context.cookies();
    const cookies: BrowserCookie[] = rawCookies.map(c => ({
        name: c.name,
        value: c.value,
        domain: c.domain,
        path: c.path,
        expires: c.expires,
        httpOnly: c.httpOnly,
        secure: c.secure,
        sameSite: c.sameSite as BrowserCookie['sameSite'],
    }));

    saveCookies(cookies, cookiePath);
    console.log(`✅ Cookies saved to ${cookiePath} (${cookies.length} cookies)`);

    await browser.close();
    return { context, cookies };
}

/**
 * Create a browser context with saved cookies.
 * Returns null if cookies are missing or expired (triggers re-auth).
 */
export async function createAuthenticatedContext(
    cookiePath: string = DEFAULT_COOKIE_PATH,
): Promise<BrowserContext | null> {
    const cookies = loadCookies(cookiePath);
    if (!cookies || cookies.length === 0) return null;

    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
        viewport: { width: 1280, height: 720 },
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    });

    // Add cookies to context
    await context.addCookies(
        cookies.map(c => ({
            name: c.name,
            value: c.value,
            domain: c.domain,
            path: c.path,
            expires: c.expires ?? -1,
            httpOnly: c.httpOnly ?? false,
            secure: c.secure ?? true,
            sameSite: c.sameSite ?? 'None' as const,
        }))
    );

    return context;
}

/**
 * Check if authenticated session is still valid.
 * Returns true if we can access X home page without being redirected to login.
 */
export async function validateSession(context: BrowserContext): Promise<boolean> {
    const page = await context.newPage();
    try {
        const response = await page.goto(`${X_BASE_URL}/home`, {
            waitUntil: 'domcontentloaded',
            timeout: 15_000,
        });

        const url = page.url();
        const isLoginPage = url.includes('/login') || url.includes('/i/flow/login');
        const isOk = response?.status() === 200 && !isLoginPage;

        await page.close();
        return isOk;
    } catch {
        await page.close();
        return false;
    }
}
