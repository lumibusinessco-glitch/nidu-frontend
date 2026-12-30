const { launch, audit, save, watch, privacy, base, assert } = require('./helpers.cjs');
const { fillPersonal, continueStep, reviewContact } = require('./onboarding.cjs');
(async () => {
 const { browser, page } = await launch();
 const report = { audits: [], checks: [] }; watch(page, report);
 try {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto(base + '/negocio');
  assert.match(await page.locator('.dashboard-overview').innerText(), /Por elegir/);
  assert.doesNotMatch(await page.locator('.dashboard-overview').innerText(), /Básico para 0 perfiles/);
  await page.goto(base + '/negocio/agenda');
  assert.equal(await page.getByRole('link', { name: 'Elegir mis perfiles', exact: true }).count(), 1);
  assert.equal(await page.locator('.profile-switcher').count(), 0);
  for (const id of ['domicilio', 'hogar', 'guarderia']) {
   await page.goto(base + '/negocio/perfiles/' + id);
   assert.match(await page.locator('main').innerText(), /Empieza a preparar tu presentación/);
   assert.doesNotMatch(await page.locator('main').innerText(), /temporal|recargaste|demostración|servidor/i);
  }
  await page.goto(base);
  await page.getByRole('button', { name: 'Créditos fotográficos', exact: true }).click();
  await audit(page, 'ux-creditos', report, true);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('dialog[open]').count(), 0);
  await page.goto(base + '/registro/prestador');
  await page.getByRole('checkbox', { name: /Cuidado a domicilio/ }).check();
  await continueStep(page);
  for (const name of ['Nombres', 'Apellidos', 'Correo electrónico', 'Celular']) {
   assert.equal(await page.getByLabel(name, { exact: true }).inputValue(), '', 'No preloaded sample contact data');
  }
  await fillPersonal(page);
  await page.getByLabel('Nombres', { exact: true }).fill('A'.repeat(80));
  await page.getByLabel('Apellidos', { exact: true }).fill('B'.repeat(80));
  await page.getByLabel('Departamento', { exact: true }).fill('C'.repeat(80));
  await continueStep(page); await reviewContact(page);
  await audit(page, 'ux-revision-texto-largo', report, true);
  await continueStep(page);
  await page.getByRole('button', { name: 'Completar perfiles después' }).click();
  assert.equal(await page.getByRole('button', { name: /pagar|contratar|activar/i }).count(), 0);
  assert.equal(await page.getByRole('button', { name: 'Premium · Próximamente' }).isDisabled(), true);
  await page.getByRole('button', { name: 'Ver resumen' }).click();
  assert.match(await page.locator('.summary-profiles').innerText(), /Borrador/);
  assert.doesNotMatch(await page.locator('main').innerText(), /cuenta creada|verificado|pago realizado|publicado/i);
  await page.getByRole('link', { name: 'Ir a mi panel' }).click();
  await page.getByRole('button', { name: 'Menú del panel', exact: true }).click();
  await page.getByRole('navigation', { name: 'Administración de negocio' }).getByRole('link', { name: 'Configuración', exact: true }).click();
  await audit(page, 'ux-configuracion-texto-largo', report, true);
  assert.match(await page.locator('.account-details').innerText(), /Verificación\s*Pendiente/);
  await privacy(page, report);
  report.checks.push('Empty dashboard/agenda and missing profiles offer contextual next steps; no preloaded contact data; credits retained; long contact values wrap at 320px; no account/payment/verification success or activation controls; Premium remains coming soon');
  report.passed = true;
 } catch (error) { report.failure = error.stack; process.exitCode = 1; }
 finally { save('ux', report); console.log(JSON.stringify({ passed: report.passed, failure: report.failure, audits: report.audits.length, errors: report.errors }, null, 2)); await browser.close(); }
})();
