/* Page and Firestore rules tests for Everglade full test run. */
const path = require('path');

const SITE = 'https://juk3p.github.io/evergladewebstudio.io/';
const OUT = path.join(process.cwd(), 'check-results');
const API_KEY = 'AIzaSyAfgVjED5cDZFttjZXzgC5d6-c_BtaqnKI';
const PROJECT = 'everglade-client-portal';
const TEST_EMAIL = 'test@everglade-client-test.com';
const TEST_PASS = 'test123';
const TEST_UID = 'M9xHdmyTSlYFEQ8Xi77McgYk33g1';
const FS_BASE = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents';

/* check() and notes are set on globalThis by the main script. */
async function testPage(browser, file, width, height, label) {
    const ctx = await browser.newContext({ viewport: { width, height } });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    try {
        await page.goto(SITE + file, { waitUntil: 'load', timeout: 60000 });
        await page.waitForTimeout(1500);

        const signin = page.locator('.nav-signin');
        const count = await signin.count();
        check(label + ': nav has one Sign In button', count === 1, 'count=' + count);
        if (count) {
            const txt = (await signin.first().innerText()).trim();
            const href = await signin.first().getAttribute('href');
            const isVis = await signin.first().isVisible();
            const style = await signin.first().evaluate((n) => {
                const s = getComputedStyle(n);
                const r = n.getBoundingClientRect();
                return { bg: s.backgroundColor, color: s.color, w: Math.round(r.width), h: Math.round(r.height) };
            });
            check(label + ': nav button says Sign In', txt === 'Sign In', JSON.stringify(txt));
            check(label + ': nav button links to portal.html', href === 'portal.html', String(href));
            check(label + ': nav button visible', isVis, JSON.stringify(style));
            const solid = style.bg !== 'rgba(0, 0, 0, 0)' && style.bg !== 'transparent' && style.color !== style.bg;
            check(label + ': nav button has solid colors', solid, 'bg=' + style.bg + ' text=' + style.color);
            if (label.startsWith('voltix')) check(label + ': voltix button uses blue accent', style.bg === 'rgb(142, 154, 255)', style.bg);
        }

        const portalLinks = await page.locator('a[href="portal.html"]').evaluateAll((els) =>
            els.map((e) => ({ text: e.textContent.replace(/\s+/g, ' ').trim(), where: e.closest('footer') ? 'footer' : 'other' }))
        );
        check(label + ': two portal links (nav + footer), all say Sign In',
            portalLinks.length === 2 && portalLinks.every((l) => l.text === 'Sign In'),
            JSON.stringify(portalLinks));
        const footerSignIn = portalLinks.filter((l) => l.where === 'footer');
        check(label + ': footer link says Sign In', footerSignIn.length === 1 && footerSignIn[0].text === 'Sign In', JSON.stringify(footerSignIn));

        const bodyText = await page.locator('body').innerText();
        check(label + ': no Client Login text on page', !/Client Login/i.test(bodyText), '');

        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        check(label + ': no horizontal overflow', overflow <= 1, 'overflow=' + overflow);
        check(label + ': no page or console errors', errors.length === 0, errors.slice(0, 3).join(' | '));

        await page.screenshot({ path: path.join(OUT, label + '.png'), fullPage: false });
    } catch (err) {
        check(label + ': page test crashed', false, err.message);
    }
    await ctx.close();
}

async function rulesTests() {
    const signIn = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + API_KEY, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: TEST_EMAIL, password: TEST_PASS, returnSecureToken: true })
    }).then((r) => r.json());
    if (!signIn.idToken) {
        check('rules: test login works for REST checks', false, JSON.stringify(signIn.error || signIn));
        return;
    }
    check('rules: test login works for REST checks', true, 'uid=' + signIn.localId);
    check('rules: test UID matches expected', signIn.localId === TEST_UID, signIn.localId);
    const token = signIn.idToken;
    const auth = { Authorization: 'Bearer ' + token };

    const own = await fetch(FS_BASE + '/clients/' + TEST_UID, { headers: auth });
    check('rules: owner can read own client record', own.status === 200, 'status=' + own.status);

    const ownBody = await own.json();
    const fields = Object.keys(ownBody.fields || {});
    notes.push('Test client record fields: [' + fields.join(', ') + ']. Field done is missing: ' + (!fields.includes('done') ? 'yes' : 'no') + '.');

    const other = await fetch(FS_BASE + '/clients/other-client-uid-check', { headers: auth });
    check('rules: client cannot read another client record', other.status === 403 || other.status === 404, 'status=' + other.status);

    const list = await fetch(FS_BASE + '/clients?pageSize=5', { headers: auth });
    check('rules: client cannot list all clients', list.status === 403, 'status=' + list.status);

    const noAuth = await fetch(FS_BASE + '/clients/' + TEST_UID);
    check('rules: signed-out visitor cannot read a client record', noAuth.status === 403, 'status=' + noAuth.status);

    const patch = await fetch(FS_BASE + '/clients/' + TEST_UID + '?updateMask.fieldPaths=done', {
        method: 'PATCH',
        headers: { ...auth, 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: { done: { booleanValue: false } } })
    });
    check('rules: client cannot write own record (done field)', patch.status === 403, 'status=' + patch.status);

    const create = await fetch(FS_BASE + '/clients', {
        method: 'POST',
        headers: { ...auth, 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: { name: { stringValue: 'x' } } })
    });
    check('rules: client cannot create client records', create.status === 403, 'status=' + create.status);

    const del = await fetch(FS_BASE + '/clients/' + TEST_UID, { method: 'DELETE', headers: auth });
    check('rules: client cannot delete own record', del.status === 403, 'status=' + del.status);
}

module.exports = { SITE, testPage, rulesTests };
