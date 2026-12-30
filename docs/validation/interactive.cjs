const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../..');
const artifacts = __dirname;
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(15000);
  const report = { browser: await browser.version(), states: [], shortViewport: null };
  try {
    for (const width of [320, 360, 390, 768, 1024, 1440]) {
      console.log(`Visual and interactive audit ${width}px`);
      await page.setViewportSize({ width, height: 900 });
      await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: path.join(artifacts, `viewport-${width}.png`) });
      for (const selector of ['.services-section', '.pricing-section']) {
        await page.locator(selector).scrollIntoViewIfNeeded();
        for (const img of await page.locator(selector + ' img').all()) { await img.scrollIntoViewIfNeeded(); await img.evaluate(el => el.decode()); }
        await page.locator(selector).screenshot({ path: path.join(artifacts, `${selector.slice(1)}-${width}.png`) });
      }
      await page.addScriptTag({ path: path.join(root, 'node_modules/axe-core/axe.min.js') });
      report.axeVersion = await page.evaluate(() => axe.version);
      const audit = async (state) => {
        const result = await page.evaluate(async () => {
          const result = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
          return result.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => ({ html: n.html, summary: n.failureSummary })) }));
        });
        report.states.push({ width, state, violations: result });
      };
      if (width < 1024) {
        await page.locator('.menu-toggle').click();
        await audit('mobile-menu');
        await page.screenshot({ path: path.join(artifacts, `menu-${width}.png`) });
        await page.getByRole('navigation', { name: 'Navegación móvil' }).getByRole('button', { name: 'Ofrecer mis servicios' }).click();
        await audit('provider-dialog-from-mobile-menu');
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => !document.querySelector('dialog[open]'));
        assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'), 'true');
        assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Ofrecer mis servicios');
        await page.keyboard.press('Escape');
      }
      for (const label of ['Buscar cuidador', 'Conocer el plan Básico', 'Créditos fotográficos']) {
        await page.getByRole('button', { name: label, exact: true }).first().click();
        await audit(label);
        const bounds = await page.locator('dialog[open]').boundingBox();
        assert(bounds.x >= 0 && bounds.x + bounds.width <= width + 1, 'Dialog outside viewport');
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => !document.querySelector('dialog[open]'));
      }
    }
    await page.setViewportSize({ width: 320, height: 568 });
    await page.getByRole('button', { name: 'Créditos fotográficos' }).click();
    await page.locator('dialog[open] .dialog-back').scrollIntoViewIfNeeded();
    const short = await page.locator('dialog[open]').evaluate(el => ({ clientHeight: el.clientHeight, scrollHeight: el.scrollHeight, top: el.getBoundingClientRect().top, bottom: el.getBoundingClientRect().bottom }));
    assert(short.scrollHeight > short.clientHeight && short.top >= 0 && short.bottom <= 568);
    await page.screenshot({ path: path.join(artifacts, 'credits-320x568.png') });
    await page.locator('dialog[open] .dialog-back').click();
    report.shortViewport = { width: 320, height: 568, ...short, closeReachable: true };
    assert(report.states.every(state => state.violations.length === 0), 'Interactive accessibility violations');
    report.passed = true;
  } catch (error) { report.failure = error.stack; process.exitCode = 1; }
  finally { fs.writeFileSync(path.join(artifacts, 'interactive-report.json'), JSON.stringify(report, null, 2)); console.log(JSON.stringify(report, null, 2)); await browser.close(); }
})();
