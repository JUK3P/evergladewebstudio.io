const { execSync } = require('child_process');
const { chromium } = require('playwright');

const repo = process.env.GITHUB_WORKSPACE || process.cwd();
process.chdir(repo);

function run(cmd) {
  execSync(cmd, { stdio: 'inherit' });
}

async function main() {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1119, height: 900 },
    deviceScaleFactor: 2,
    reducedMotion: 'reduce'
  });
  const page = await context.newPage();
  const stamp = Date.now();
  const base = 'https://juk3p.github.io/TOUCHLINE/';

  await page.goto(base + 'index.html?nocache=' + stamp, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);

  // Hide the sticky navbar and the last two product rows so the shot ends cleanly after row 2
  await page.addStyleTag({ content: '.navbar { display: none !important; } #shop-container .product-card:nth-child(n+7) { display: none !important; }' });
  await page.waitForTimeout(400);
  await page.locator('.shop').screenshot({ path: 'Images/touchline-shop-all-products.png' });
  console.log('Captured touchline-shop-all-products.png');

  await browser.close();

  run('git config user.name "github-actions[bot]"');
  run('git config user.email "41898282+github-actions[bot]@users.noreply.github.com"');
  run('git add Images/touchline-shop-all-products.png');
  run('git commit -m "Recapture TOUCHLINE shop shot with two clean product rows" -m "🤖 Generated with Freebuff" -m "Co-Authored-By: Freebuff <noreply@freebuff.com>"');

  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      run('git push origin HEAD:main');
      console.log('Pushed on attempt', attempt);
      return;
    } catch (error) {
      console.log('Push attempt', attempt, 'failed, rebasing and retrying');
      run('git pull --rebase origin main');
    }
  }

  throw new Error('Could not push after 5 attempts');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
