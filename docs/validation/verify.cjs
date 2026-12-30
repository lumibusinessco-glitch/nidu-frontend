const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright-core');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '../..');
const artifacts = __dirname;
fs.mkdirSync(artifacts, { recursive: true });

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  console.log('Chrome launched');
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(15000);
  const errors = [];
  const externalRequests = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  page.on('request', request => { if (!request.url().startsWith('http://127.0.0.1:4173')) externalRequests.push(request.url()); });
  const report = { viewports: [], interactions: [], errors, externalRequests };
  try {
    for (const width of [320, 360, 390, 768, 1024, 1440]) {
      console.log(`Checking ${width}px`);
      await page.setViewportSize({ width, height: 900 });
      await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      for (const image of await page.locator('img').all()) {
        await image.scrollIntoViewIfNeeded();
        await image.evaluate(image => image.decode());
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      const geometry = await page.evaluate(() => ({
        viewport: innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        overflow: [...document.querySelectorAll('body *')].filter(el => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && (r.left < -1 || r.right > innerWidth + 1);
        }).map(el => `${el.tagName}.${el.className}`),
        imagesLoaded: [...document.images].every(image => image.complete && image.naturalWidth > 0),
        font: getComputedStyle(document.body).fontFamily,
      }));
      assert.equal(geometry.scrollWidth, width, `horizontal overflow at ${width}`);
      assert.deepEqual(geometry.overflow, [], `out-of-bounds elements at ${width}`);
      assert.equal(geometry.imagesLoaded, true);
      await page.addScriptTag({ path: path.join(root, 'node_modules/axe-core/axe.min.js') });
      const audit = await page.evaluate(async () => {
        const results = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
        return results.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.map(n => ({ html: n.html, summary: n.failureSummary })) }));
      });
      report.viewports.push({ width, ...geometry, violations: audit });
      await page.screenshot({ path: path.join(artifacts, `landing-${width}.png`), fullPage: true });
      if (width < 1024) {
        const menu = page.locator('.menu-toggle');
        await menu.click();
        assert.equal(await menu.getAttribute('aria-expanded'), 'true');
        await page.keyboard.press('Escape');
        assert.equal(await menu.getAttribute('aria-expanded'), 'false');
        assert.equal(await menu.evaluate(el => document.activeElement === el), true);
        await menu.click();
        await page.getByRole('navigation', { name: 'Navegación móvil' }).getByRole('link', { name: 'Planes', exact: true }).click();
        assert.equal(await menu.getAttribute('aria-expanded'), 'false');
        assert.equal(await page.evaluate(() => document.activeElement.id), 'planes');
        report.interactions.push(`Mobile menu opens, Escape restores focus, navigation focuses section: ${width}`);
      }
      const trigger = page.getByRole('button', { name: 'Buscar cuidador', exact: true }).first();
      await trigger.click();
      const dialog = page.locator('dialog[open]');
      assert.equal(await dialog.count(), 1);
      assert.equal(await dialog.getByRole('button', { name: 'Cerrar', exact: true }).evaluate(el => el === document.activeElement), true);
      for (let i = 0; i < 5; i++) {
        await page.keyboard.press('Tab');
        const active = await page.evaluate(() => ({ tag: document.activeElement.tagName, inside: !!document.activeElement.closest('dialog[open]') }));
        assert(active.inside || active.tag === 'BODY', 'Focus leaked to background');
      }
      assert.equal(await dialog.locator('input, select, textarea').count(), 0);
      await page.screenshot({ path: path.join(artifacts, `dialog-${width}.png`) });
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('dialog[open]') && document.body.style.overflow !== 'hidden');
      assert.equal(await trigger.evaluate(el => el === document.activeElement), true);
      report.interactions.push(`Owner dialog focus, containment, Escape, restore: ${width}`);
    }
    for (const label of ['Ofrecer mis servicios', 'Conocer el plan Básico', 'Encontrar cuidadores', 'Explorar hogares', 'Explorar guarderías', 'Créditos fotográficos']) {
      await page.getByRole('button', { name: label, exact: true }).first().click();
      const dialog = page.locator('dialog[open]');
      assert.equal(await dialog.count(), 1);
      if (label === 'Créditos fotográficos') assert.equal(await dialog.getByRole('link').count(), 6);
      await dialog.getByRole('button', { name: 'Seguir explorando' }).click();
      await page.waitForFunction(() => !document.querySelector('dialog[open]'));
      report.interactions.push(`${label}: informational dialog opens and closes`);
    }
    assert.equal(await page.locator('.plan-premium button, .plan-premium a').count(), 0);
    assert.equal(await page.locator('input, select, textarea, form').count(), 0);
    assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
    assert.equal(await page.locator('h1').count(), 1);
    assert.equal(await page.locator('html').getAttribute('lang'), 'es-CO');
    report.interactions.push('Premium not actionable; no forms/storage; one h1; es-CO');
    await page.goto('http://127.0.0.1:4173', { waitUntil: 'networkidle' });
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.className), 'skip-link');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'contenido');
    report.interactions.push('Skip link keyboard navigation');
    assert.deepEqual(errors, []);
    assert.deepEqual(externalRequests, []);
    assert(report.viewports.every(v => v.violations.length === 0), 'Accessibility violations found');
    report.passed = true;
  } catch (error) {
    report.failure = error.stack;
    process.exitCode = 1;
  } finally {
    fs.writeFileSync(path.join(artifacts, 'report.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report, null, 2));
    await browser.close();
  }
})();
