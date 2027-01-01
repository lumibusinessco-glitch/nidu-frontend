const { launch, audit, save, watch, privacy, base, assert } = require('./helpers.cjs');
const { seed, widths } = require('./onboarding.cjs');
const sections = [
  ['Inicio', '/negocio'], ['Mis perfiles', '/negocio/perfiles'], ['Agenda', '/negocio/agenda'], ['Reservas', '/negocio/reservas'], ['Clientes y mascotas', '/negocio/clientes'], ['Calificaciones', '/negocio/calificaciones'], ['Estadísticas', '/negocio/estadisticas'], ['Membresía', '/negocio/membresia'], ['Configuración', '/negocio/configuracion'],
];
async function navigate(page, label, route) {
  const toggle = page.getByRole('button', { name: 'Menú del panel', exact: true });
  if (await toggle.isVisible()) await toggle.click();
  await page.getByRole('navigation', { name: 'Administración de negocio' }).getByRole('link', { name: label, exact: true }).click();
  await page.waitForURL(url => url.pathname === route);
  await page.locator('#panel-content h1').waitFor();
}
(async () => {
  const { browser, page } = await launch();
  const report = { audits: [], checks: [] }; watch(page, report);
  try {
    await page.goto(base + '/negocio');
    assert.equal(await page.locator('.business-profile-card').count(), 0);
    assert.match(await page.locator('main').innerText(), /Aún no has seleccionado/);
    await audit(page, 'panel-sin-perfiles', report);
    await seed(page);
    await page.getByRole('link', { name: 'Ir a mi panel' }).click();
    await page.waitForURL('**/negocio');
    assert.equal(await page.locator('.business-profile-card').count(), 3);
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      if (width < 1024) {
        const toggle = page.locator('button[aria-controls="business-navigation"]');
        await toggle.click();
        assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
        await audit(page, 'menu-panel', report, width === 320);
        await page.keyboard.press('Escape');
        assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
        assert.equal(await toggle.evaluate(el => el === document.activeElement), true);
      }
      for (const [label, route] of sections) {
        await navigate(page, label, route);
        const active = page.locator('#business-navigation [aria-current="page"]');
        assert.equal(await active.getAttribute('href'), route);
        if (width < 1024) assert.equal(await page.getByRole('button', { name: 'Menú del panel', exact: true }).getAttribute('aria-expanded'), 'false');
        const key = route === '/negocio' ? 'inicio-panel' : route.split('/').pop();
        await audit(page, key, report, [320, 1440].includes(width) && ['Inicio', 'Mis perfiles'].includes(label));
        if (label === 'Mis perfiles') {
          assert.equal(await page.locator('.business-profile-card').count(), 3);
          assert.equal(await page.getByRole('button', { name: /^Añadir/ }).count(), 0);
          for (const id of ['domicilio', 'hogar', 'guarderia']) {
            const card = page.locator(`[data-profile="${id}"]`);
            assert.match(await card.innerText(), /Borrador.*No publicado/);
            assert.equal(await card.getByRole('link', { name: /^Editar perfil/ }).getAttribute('href'), `/negocio/perfiles/${id}`);
            assert.equal(await card.getByRole('link', { name: /^Vista previa/ }).getAttribute('href'), `/negocio/perfiles/${id}/vista-previa`);
          }
        }
        if (label === 'Membresía') {
          assert.match(await page.getByTestId('basic-price').innerText(), /89.000/);
          assert.match(await page.getByTestId('premium-price').innerText(), /159.000/);
          assert.equal(await page.getByRole('button', { name: 'Premium · Próximamente' }).isDisabled(), true);
        }
        if (['Reservas', 'Clientes y mascotas', 'Calificaciones', 'Estadísticas'].includes(label)) {
          assert.equal(await page.getByLabel('Filtrar por perfil').count(), 0, 'No inactive filters in empty states');
          assert.equal(await page.locator('.empty-state').count(), 1);
        }
      }
    }
    await page.getByRole('link', { name: 'Revisar mis datos', exact: true }).click();
    await page.waitForURL('**/registro/prestador');
    assert.equal(await page.getByLabel('Nombres', { exact: true }).inputValue(), 'Persona');
    await page.getByLabel('Nombres', { exact: true }).fill('Lucía');
    await page.getByRole('button', { name: /^Continuar/ }).click();
    assert.match(await page.locator('.account-details').innerText(), /Lucía/);
    assert.equal(await page.locator('#verification-code').count(), 0);
    await page.goBack();
    await page.waitForURL('**/negocio/configuracion');
    assert.match(await page.locator('.account-details').innerText(), /Lucía/);
    assert.match(await page.locator('.account-details').innerText(), /Verificación\s*Pendiente/);
    await page.reload();
    await navigate(page, 'Mis perfiles', '/negocio/perfiles');
    assert.equal(await page.locator('.business-profile-card').count(), 0, 'Reload discards drafts');
    for (const label of ['Añadir domicilio', 'Añadir hogar', 'Añadir guardería']) await page.getByRole('button', { name: label, exact: true }).click();
    assert.equal(await page.locator('.business-profile-card').count(), 3);
    assert.equal(await page.getByRole('button', { name: /^Añadir/ }).count(), 0);
    await page.goto(base + '/negocio');
    await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'panel-content');
    await privacy(page, report);
    report.checks.push('Direct empty entry, wizard -> dashboard state, nine routes, responsive menu Escape/focus/close-on-navigation, draft cards, no duplicates, empty business data, membership, reload clearing, direct profile addition, skip link');
    report.passed = true;
  } catch (error) { report.failure = error.stack; process.exitCode = 1; }
  finally { save('dashboard', report); console.log(JSON.stringify({ passed: report.passed, failure: report.failure, audits: report.audits.length, errors: report.errors }, null, 2)); await browser.close(); }
})();
