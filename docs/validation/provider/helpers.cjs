const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || path.join(process.env.TEMP, 'nidu-landing-qa/node_modules/playwright-core'));
const base = process.env.NIDU_QA_URL || 'http://127.0.0.1:3000';
const root = path.resolve(__dirname, '../../..');
async function launch() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(15000);
  return { browser, page };
}
async function audit(page, name, report, screenshot = false) {
  // Wait for route metadata before auditing client navigation; never skip title checks.
  await page.waitForFunction(() => document.title.trim().length > 0);
  await page.evaluate(() => document.fonts.ready);
  const copy = `${await page.title()}\n${await page.locator('body').innerText()}`;
  assert.doesNotMatch(copy, /\bdemo\b|demostraci[oó]n|prototipo|backend|servidores?|datos de (?:prueba|ejemplo)|\b123456\b|(?:borradores|datos|cambios) temporales|temporalmente|en memoria|autenticaci[oó]n|integraci[oó]n|fase posterior|proyecto en desarrollo|no implementad[oa]/i, `${name}: development copy must stay in docs`);
  assert.doesNotMatch(copy, /cuenta creada|registro exitoso|correo verificado|verificaci[oó]n completada|pago realizado|publicado correctamente|guardado correctamente/i, `${name}: no false confirmations`);
  const geometry = await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth }));
  assert.equal(geometry.scrollWidth, geometry.width, `${name}: overflow`);
  if (!await page.evaluate(() => Boolean(window.axe))) await page.addScriptTag({ path: path.join(root, 'node_modules/axe-core/axe.min.js') });
  const violations = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })).violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => ({ html: n.html, summary: n.failureSummary })) })));
  report.audits.push({ name, ...geometry, violations });
  if (screenshot) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: path.join(__dirname, `${name}-${geometry.width}.png`), fullPage: true });
  }
  assert.deepEqual(violations, [], `${name}: axe violations`);
}
function save(name, report) { fs.writeFileSync(path.join(__dirname, `${name}-report.json`), JSON.stringify(report, null, 2)); }
function watch(page, report) {
  report.errors = [];
  report.mutations = [];
  page.on('pageerror', error => report.errors.push(error.message));
  page.on('request', request => {
    if (!['GET', 'HEAD'].includes(request.method())) report.mutations.push({ method: request.method(), url: request.url() });
  });
}
async function privacy(page, report) {
  assert.equal(await page.locator('input[type="password"]').count(), 0, 'No credentials collected');
  assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0, 'No browser persistence');
  assert.deepEqual(report.errors, [], 'No JS errors');
  // Next dev can send development-only diagnostics; exported builds must never mutate.
  assert.deepEqual(report.mutations.filter(request => !request.url.includes('/__nextjs')), [], 'No data submissions');
}
module.exports = { launch, audit, save, watch, privacy, base, root, assert };
