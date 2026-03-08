/**
 * Twitter/X Cookie Setup
 * Run: npx tsx scripts/twitter-login.ts
 *
 * Guides you through exporting cookies from your browser and saving them.
 */
import { existsSync } from 'node:fs';
import { saveCookies, loadCookies } from '../src/connectors/twitter/cookies.js';
import type { BrowserCookie } from '../src/connectors/twitter/types.js';

const COOKIE_PATH = './data/twitter-cookies.json';

async function main() {
    console.log('🍪 Twitter/X Cookie Setup\n');

    // Check if cookies already exist
    const existing = loadCookies(COOKIE_PATH);
    if (existing && existing.length > 0) {
        console.log(`✅ Cookies already saved (${existing.length} cookies at ${COOKIE_PATH})`);
        console.log('   To re-export, delete the file and run this again.\n');
        console.log('Next step: npx tsx scripts/twitter-poll.ts');
        return;
    }

    console.log('To capture your X session cookies, follow these steps:\n');
    console.log('1. Open x.com in Chrome/Firefox and make sure you are logged in');
    console.log('2. Open DevTools (F12 or Cmd+Opt+I)');
    console.log('3. Go to the Application tab (Chrome) or Storage tab (Firefox)');
    console.log('4. Click "Cookies" → "https://x.com"');
    console.log('5. Find these essential cookies and note their values:\n');
    console.log('   • auth_token');
    console.log('   • ct0');
    console.log('   • twid\n');
    console.log('────────────────────────────────────────────');
    console.log('ALTERNATIVE (easier): Use the "EditThisCookie" or "Cookie-Editor"');
    console.log('browser extension → export all x.com cookies as JSON → save to:');
    console.log(`   ${COOKIE_PATH}`);
    console.log('────────────────────────────────────────────\n');
    console.log('For the quick method, paste the 3 cookie values below.');
    console.log('(Or Ctrl+C to cancel and use the extension method instead)\n');

    // Read from stdin
    const readline = await import('node:readline');
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

    const ask = (q: string): Promise<string> =>
        new Promise(resolve => rl.question(q, resolve));

    const authToken = await ask('auth_token: ');
    const ct0 = await ask('ct0: ');
    const twid = await ask('twid: ');

    rl.close();

    if (!authToken || !ct0) {
        console.log('\n❌ auth_token and ct0 are required.');
        process.exit(1);
    }

    const cookies: BrowserCookie[] = [
        { name: 'auth_token', value: authToken.trim(), domain: '.x.com', path: '/', secure: true, httpOnly: true, sameSite: 'None' },
        { name: 'ct0', value: ct0.trim(), domain: '.x.com', path: '/', secure: true, httpOnly: false, sameSite: 'Lax' },
        { name: 'twid', value: twid.trim(), domain: '.x.com', path: '/', secure: true, httpOnly: false, sameSite: 'None' },
    ];

    saveCookies(cookies, COOKIE_PATH);
    console.log(`\n✅ Cookies saved to ${COOKIE_PATH}`);
    console.log('Next step: npx tsx scripts/twitter-poll.ts');
}

main().catch(err => {
    console.error('❌ Setup failed:', err.message);
    process.exit(1);
});
