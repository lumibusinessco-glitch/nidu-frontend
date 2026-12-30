const { launch, audit, save, watch, privacy, base, assert } = require('./helpers.cjs');
const { widths } = require('./onboarding.cjs');
const previous = process.env.NIDU_QA_KEYBOARD_ONLY ? require('./landing-keyboard-report.json') : null;
(async () => {
  const { browser, page } = await launch();
  const report = { audits: previous?.audits || [], checks: previous?.checks || [] }; watch(page, report);
  try {
    for (const width of previous ? [] : widths) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(base);
      assert.match(await page.locator('.plan-basic .price').innerText(), /Desde\s*\$\s?49.000/);
      assert.match(await page.locator('.plan-premium .price').innerText(), /Desde\s*\$\s?99.000/);
      assert.equal(await page.locator('.plan-premium button, .plan-premium a').count(), 0);
      assert.equal(await page.getByRole('button', { name: /buscar cuidador|encontrar cuidadores|explorar hogares|explorar guarderías/i }).count(), 0);
      const careGuide = page.getByRole('link', { name: 'Conocer tipos de cuidado', exact: true }).first();
      await careGuide.click();
      await page.waitForURL('**/#servicios');
      assert.equal(await page.locator('dialog[open]').count(), 0);
      await audit(page, 'landing-actual', report, width === 320 || width === 1440);
      if (width < 1024) {
        await page.getByRole('button', { name: 'Menú', exact: true }).click();
        const menu = page.getByRole('navigation', { name: 'Navegación móvil' });
        await menu.getByRole('link', { name: 'Ofrecer mis servicios', exact: true }).click();
      } else await page.getByRole('link', { name: 'Ofrecer mis servicios', exact: true }).first().click();
      await page.waitForURL('**/registro/prestador');
      assert.equal(await page.getByRole('checkbox').count(), 3);
      report.checks.push(`CTA landing -> onboarding at ${width}`);
    }
    await page.goto(base + '/registro/prestador');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.className), 'skip-link');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'registro');
    const first = page.locator('input[name="modalities"]').first();
    await first.focus();
    assert.notEqual(await first.evaluate(el => getComputedStyle(el).outlineStyle), 'none');
    await page.keyboard.press('Space');
    assert.equal(await first.isChecked(), true);
    await page.getByRole('button', { name: /^Continuar/ }).focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.activeElement.id === 'wizard-title');
    assert.match(await page.locator('h1').innerText(), /conocerte/);
    report.checks.push('Skip link targets main; Space toggles modality; visible field focus; Enter advances with heading focused');
    await privacy(page, report);
    report.passed = true;
  } catch (error) { report.failure = error.stack; process.exitCode = 1; }
  finally { save('landing-keyboard', report); console.log(JSON.stringify({ passed: report.passed, failure: report.failure, audits: report.audits.length }, null, 2)); await browser.close(); }
})();
