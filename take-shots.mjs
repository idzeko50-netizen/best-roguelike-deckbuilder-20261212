// Take Emberline Reliquary screenshots with Camoufox + playwright-core,
// headed under Xvfb, then run a scripted play-test with real input.
// Serves game/ locally, loads each shot from shots.json (?shot=...),
// waits for window.__shotReady, records console errors and any
// non-local request, and saves a JPEG into screenshots/.
//
//   xvfb-run -a -s "-screen 0 1280x800x24" node take-shots.mjs [quality]
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, statSync, mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { firefox } = require('/home/hatch/workspace/sheeridVerify/node_modules/playwright-core');

const ENTRY = dirname(fileURLToPath(import.meta.url));
const CAMOUFOX = '/home/hatch/.cache/camoufox/browsers/official/158.0.1-beta.41-3f2eb1d0/camoufox';
const PORT = 8917;
const QUALITY = Number(process.argv[2] || 84);
const shots = JSON.parse(readFileSync(join(ENTRY, 'shots.json'), 'utf8'));

function startServer() {
  return new Promise((resolve, reject) => {
    const proc = spawn('node', ['serve.ts', '--port', String(PORT)], { cwd: ENTRY, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    proc.stdout.on('data', (d) => { out += d; if (out.includes('is on http')) resolve(proc); });
    proc.stderr.on('data', (d) => { out += d; });
    setTimeout(() => reject(new Error('server did not start: ' + out)), 15000);
  });
}
function watch(page, errors, external) {
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', (err) => errors.push('pageerror: ' + err.message));
  page.on('request', (req) => {
    const u = req.url();
    if (!u.startsWith(`http://localhost:${PORT}`) && !u.startsWith(`http://127.0.0.1:${PORT}`)) external.push(u);
  });
  page.on('requestfailed', (req) => errors.push('requestfailed: ' + req.url() + ' ' + (req.failure()?.errorText || '')));
}
// This Camoufox build under Playwright never executes a page's own
// <script> tags, though evaluate() runs JS fine — boot the game's own
// module with a dynamic import: same code, same browser, real render.
// In a normal browser the <script type="module"> tag runs it.
async function boot(page, query) {
  await page.goto(`http://localhost:${PORT}/${query}`, { waitUntil: 'load', timeout: 30000 });
  await page.waitForTimeout(400);
  await page.evaluate(async () => {
    if (!window.__ember) await import('./src/main.js');
  });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 30000 });
  await page.waitForTimeout(450);
}

const server = await startServer();
console.log('server up on', PORT);
mkdirSync(join(ENTRY, 'screenshots'), { recursive: true });
const browser = await firefox.launch({
  executablePath: CAMOUFOX,
  headless: false,
  env: { ...process.env, LIBGL_ALWAYS_SOFTWARE: '1', MOZ_ENABLE_WAYLAND: '0' },
});
const report = { shots: [], errors: [], playtest: {} };
try {
  for (const shot of shots) {
    const page = await browser.newPage({ viewport: shot.viewport });
    const errors = [], external = [];
    watch(page, errors, external);
    await boot(page, shot.query);
    await page.mouse.move(1268, 788);
    await page.waitForTimeout(220);
    const state = await page.evaluate(() => window.__ember.state());
    const path = join(ENTRY, 'screenshots', shot.name);
    await page.screenshot({ path, type: 'jpeg', quality: QUALITY });
    const size = statSync(path).size;
    console.log(`${shot.name}: ${size} bytes${size > 262144 ? '  OVER 256 KiB!' : ''} errors=${errors.length} external=${external.length} state=${JSON.stringify(state)}`);
    report.shots.push({ file: shot.name, bytes: size, errors, external, state });
    if (errors.length) report.errors.push(...errors.map((e) => shot.name + ': ' + e));
    if (external.length) report.errors.push(...external.map((e) => shot.name + ': external request ' + e));
    await page.close();
  }

  // Scripted play-test: real mouse + keyboard from title to reward.
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [], external = [];
  watch(page, errors, external);
  const st = async () => page.evaluate(() => window.__ember.state());
  await boot(page, '?seed=7');
  report.playtest.title = await st();
  await page.click('[data-action="start"]');
  await page.waitForTimeout(250);
  report.playtest.afterStart = await st();
  await page.click('.map-node.open');
  await page.waitForTimeout(300);
  report.playtest.battle = await st();

  // Play cards with the mouse: click a card, click a foe if it needs one.
  let cardsClicked = 0;
  for (let turn = 0; turn < 25; turn++) {
    if ((await st()).screen !== 'battle') break;
    for (let play = 0; play < 8; play++) {
      const pick = await page.evaluate(() => {
        const run = window.__ember.run();
        if (run.screen !== 'battle') return null;
        // first playable index, read from the DOM's unaffordable marking
        const cards = [...document.querySelectorAll('.hand .card')];
        for (let i = 0; i < cards.length; i++) {
          if (!cards[i].classList.contains('unaffordable')) {
            return { index: i, needsFoe: run.battle.hand[i] && document.querySelector('.message') === null };
          }
        }
        return null;
      });
      if (!pick) break;
      const before = await st();
      await page.click(`.hand .card[data-index="${pick.index}"]`);
      await page.waitForTimeout(180);
      const mid = await st();
      if (mid.screen === 'battle' && mid.hand === before.hand) {
        // Card is selected and waiting for a target: click the first foe.
        await page.click('.foe-body:not([disabled])');
        await page.waitForTimeout(180);
      }
      cardsClicked++;
      if ((await st()).screen !== 'battle') break;
    }
    if ((await st()).screen !== 'battle') break;
    if (turn === 0) await page.keyboard.press('KeyE'); // keyboard end turn
    else await page.click('[data-action="end-turn"]');
    await page.waitForTimeout(300);
  }
  report.playtest.cardsClicked = cardsClicked;
  report.playtest.afterBattle = await st();
  if ((await st()).screen === 'reward') {
    await page.click('.choice-cards .card');
    await page.waitForTimeout(250);
  }
  report.playtest.afterReward = await st();
  // Progress: pick the next open room from the map.
  if ((await st()).screen === 'map') {
    await page.click('.map-node.open');
    await page.waitForTimeout(300);
  }
  report.playtest.progressed = await st();
  report.playtest.errors = errors;
  report.playtest.external = external;
  console.log('PLAYTEST:', JSON.stringify(report.playtest, null, 1));
  if (errors.length) report.errors.push(...errors.map((e) => 'playtest: ' + e));
  if (external.length) report.errors.push(...external.map((e) => 'playtest: external request ' + e));
  await page.close();
} finally {
  await browser.close();
  server.kill();
}
writeFileSync(join(ENTRY, 'shot-report.json'), JSON.stringify(report, null, 2));
console.log(report.errors.length ? `ERRORS: ${report.errors.join(' | ')}` : 'no errors, no non-local requests');
