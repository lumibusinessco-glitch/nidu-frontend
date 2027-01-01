const path = require('node:path');
const { launch, audit, save, watch, privacy, base, root, assert } = require('./helpers.cjs');
const { seed, widths } = require('./onboarding.cjs');
const ids = ['domicilio', 'hogar', 'guarderia'];
const title = id => `Cuidado Sereno ${id}`;
let blockedDate;
async function fillProfile(page, id) {
  await page.getByLabel('Nombre público', { exact: true }).fill(title(id));
  await page.getByRole('textbox', { name: 'Presentación', exact: true }).fill('Acompañamiento tranquilo, juego y descanso según las necesidades de cada mascota.');
  await page.getByLabel('Ciudad', { exact: true }).fill('Ciudad Imaginaria');
  await page.getByLabel('Zona general', { exact: true }).fill('Zona norte');
  await page.getByLabel('Experiencia', { exact: true }).fill('Tres años cuidando mascotas');
  await page.getByRole('checkbox', { name: 'Gatos', exact: true }).check();
  await page.getByRole('checkbox', { name: 'Pequeños', exact: true }).check();
  // Approved kit photos are synthetic QA inputs, never preloaded provider listings.
  await page.getByLabel('Fotografías del perfil').setInputFiles([path.join(root, 'public/brand/cat.webp'), path.join(root, 'public/brand/home.webp')]);
  await page.getByRole('button', { name: 'Añadir servicio', exact: true }).click();
  await page.getByLabel('Nombre del servicio 1', { exact: true }).fill('Cuidado diario');
  await page.getByLabel('Tarifa COP 1', { exact: true }).fill('35000');
  await page.getByLabel('Unidad de cobro 1').selectOption(id === 'domicilio' ? 'visita' : 'día');
  await page.getByRole('button', { name: 'Añadir servicio', exact: true }).click();
  await page.getByLabel('Nombre del servicio 2', { exact: true }).fill('Servicio inactivo');
  await page.getByLabel('Tarifa COP 2', { exact: true }).fill('55000');
  await page.getByRole('checkbox', { name: 'Servicio 2 habilitado' }).uncheck();
  if (id === 'domicilio') {
    await page.getByLabel('Zonas de desplazamiento').fill('Sectores norte y central');
    await page.getByLabel('Duración de las visitas (minutos)').fill('60');
  } else {
    await page.getByLabel(id === 'hogar' ? 'Características de vivienda y espacios' : 'Descripción de instalaciones y espacios').fill('Áreas de descanso y juego con supervisión.');
    await page.getByLabel('Capacidad de mascotas').fill('4');
  }
  await page.getByLabel('Condiciones de atención').fill('Encuentro previo para conocer los hábitos y necesidades de la mascota.');
  await page.getByRole('checkbox', { name: 'Lunes', exact: true }).check();
  await page.getByRole('checkbox', { name: 'Miércoles', exact: true }).check();
  await page.getByLabel('Hora de inicio').fill('08:00');
  await page.getByLabel('Hora de fin').fill('18:00');
  await page.getByLabel('Fecha para bloquear').fill(blockedDate);
  await page.getByRole('button', { name: 'Bloquear fecha', exact: true }).click();
  await page.getByRole('checkbox', { name: 'He revisado la información y los requisitos de este perfil.' }).check();
}
async function run() {
  const { browser, page } = await launch();
  const report = { date: new Date().toISOString(), audits: [], checks: [], routes: [], httpErrors: [] }; watch(page, report);
  page.on('response', r => { if (r.status() >= 400) report.httpErrors.push({ status: r.status(), url: r.url() }); });
  const profiles = async () => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.locator('a[href="/negocio/perfiles"]').first().click();
    await page.waitForURL('**/negocio/perfiles');
  };
  try {
    for (const id of ids) {
      const response = await page.goto(base + '/cuidadores/' + id);
      assert.equal(response.status(), 200);
      assert.equal(await page.locator('#business-navigation').count(), 0);
      assert.equal(await page.locator('h1').count(), 1);
      report.routes.push({ route: '/cuidadores/' + id, status: 200 });
    }
    await page.setViewportSize({ width: 320, height: 900 });
    await audit(page, 'public-unavailable', report, true);
    await seed(page);
    blockedDate = await page.evaluate(() => {
      const date = new Date(); date.setDate(date.getDate() + ((8 - date.getDay()) % 7 || 7));
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    });
    await page.getByRole('link', { name: 'Ir a mi panel' }).click();
    for (const id of ids) {
      await profiles();
      const card = page.locator(`[data-profile="${id}"]`);
      assert.equal(await card.getByRole('button', { name: 'Publicar perfil', exact: true }).isDisabled(), true);
      assert.equal(await card.getByRole('button', { name: 'Mostrar en esta sesión', exact: true }).isDisabled(), true);
      await card.getByRole('link', { name: /Editar perfil|Configurar/ }).click();
      await fillProfile(page, id);
      assert.equal(await page.getByRole('button', { name: 'Publicar perfil', exact: true }).isDisabled(), true);
      await page.getByRole('link', { name: 'Vista previa privada', exact: true }).click();
      await page.waitForURL('**/vista-previa');
      assert.equal(await page.locator('h1').innerText(), title(id));
      await page.setViewportSize({ width: 320, height: 900 });
      await audit(page, 'publication-preview-' + id, report, true);
      await page.getByRole('link', { name: 'Volver a configurar' }).click();
      await profiles();
      await card.getByRole('button', { name: 'Mostrar en esta sesión', exact: true }).click();
      assert.match(await card.innerText(), /Visible en esta sesión/);
      await page.waitForFunction(() => document.activeElement?.textContent === 'Ver perfil público');
      await card.getByRole('link', { name: /Ver perfil público/ }).click();
      await page.waitForURL('**/cuidadores/' + id);
      assert.equal(await page.locator('#business-navigation, .admin-sidebar').count(), 0);
      assert.equal(await page.locator('h1').innerText(), title(id));
      const text = await page.locator('main').innerText();
      for (const secret of ['lucia@example.com', '3000000000', '0000000042']) assert.ok(!text.includes(secret), secret + ' remains private');
      assert.match(text, /35.000/);
      assert.doesNotMatch(text, /Servicio inactivo|55.000/);
      assert.match(text, /Zona norte/);
      assert.match(text, /Pequeños/);
      assert.match(text, /aún no tiene opiniones/);
      assert.equal(await page.locator('.public-gallery img').count(), 2);
      assert.equal(await page.locator('a[href^="tel:"], a[href^="mailto:"], a[href*="wa.me"], a[href*="instagram"]').count(), 0);
      assert.equal(await page.getByRole('button', { name: 'Solicitar reserva', exact: true }).isDisabled(), true);
      const initialMonth = await page.locator('.calendar-heading h3').innerText();
      assert.equal(await page.getByRole('button', { name: 'Mes anterior' }).isDisabled(), true);
      const blockedCell = page.getByText(`${blockedDate}: sin atención`, { exact: true });
      if (await blockedCell.count() === 0) await page.getByRole('button', { name: 'Mes siguiente' }).click();
      assert.equal(await blockedCell.count(), 1, 'Date exception overrides weekly Monday');
      if (await page.locator('.calendar-heading h3').innerText() !== initialMonth) await page.getByRole('button', { name: 'Mes anterior' }).click();
      await page.getByRole('button', { name: 'Mes siguiente' }).focus();
      await page.keyboard.press('Enter');
      assert.notEqual(await page.locator('.calendar-heading h3').innerText(), initialMonth);
      await page.getByRole('button', { name: 'Mes anterior' }).click();
      for (const width of widths) {
        await page.setViewportSize({ width, height: 1000 });
        await audit(page, 'public-' + id, report, width === 320 || width === 1440);
      }
      await page.evaluate(() => { window.__shared = []; Object.defineProperty(navigator, 'share', { configurable: true, value: async data => { window.__shared.push(data); } }); });
      await page.getByRole('button', { name: 'Compartir perfil', exact: true }).click();
      const shares = await page.evaluate(() => window.__shared);
      assert.equal(shares.length, 1);
      assert.equal(shares[0].url, undefined, 'No unusable shared session URL');
      assert.match(JSON.stringify(shares), new RegExp(title(id)));
      assert.doesNotMatch(JSON.stringify(shares), /lucia@example.com|3000000000|0000000042/);
      if (id === 'domicilio') {
        await page.evaluate(() => {
          Object.defineProperty(navigator, 'share', { configurable: true, value: undefined });
          Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async text => { window.__copied = text; } } });
        });
        await page.getByRole('button', { name: 'Compartir perfil', exact: true }).click();
        assert.match(await page.evaluate(() => window.__copied), /Cuidado Sereno/);
        await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => { throw new Error('Permission denied'); } } }));
        await page.getByRole('button', { name: 'Compartir perfil', exact: true }).click();
        assert.match(await page.getByRole('textbox', { name: 'Presentación para compartir' }).inputValue(), /Cuidado Sereno/);
        const otherContext = await browser.newContext();
        const anotherTab = await otherContext.newPage();
        await anotherTab.goto(base + '/cuidadores/domicilio');
        assert.match(await anotherTab.locator('h1').innerText(), /no está disponible/);
        await otherContext.close();
      }
      // Return through history to preserve the same in-memory browsing session.
      await page.goBack();
      await page.waitForURL('**/negocio/perfiles');
      report.checks.push(id + ': complete draft, shared preview, independent public page, privacy, six viewport audits, real publication and reservation still blocked, safe sharing');
    }
    await profiles();
    await page.locator('[data-profile="hogar"]').getByRole('button', { name: 'Despublicar de esta sesión', exact: true }).click();
    assert.equal(await page.locator('[data-profile="hogar"]').getByRole('link', { name: /Ver perfil público/ }).count(), 0);
    assert.equal(await page.locator('[data-profile="domicilio"]').getByRole('link', { name: /Ver perfil público/ }).count(), 1);
    const home = page.locator('[data-profile="hogar"]');
    await home.getByRole('button', { name: 'Mostrar en esta sesión', exact: true }).click();
    await home.getByRole('link', { name: /Editar perfil|Configurar/ }).click();
    await page.getByRole('textbox', { name: 'Presentación', exact: true }).fill('Escríbeme a cuidador@example.com o al 3000000000.');
    await page.getByRole('link', { name: 'Vista previa privada', exact: true }).click();
    assert.doesNotMatch(await page.locator('main').innerText(), /cuidador@example.com|3000000000/);
    await page.getByRole('link', { name: 'Volver a configurar' }).click();
    await profiles();
    assert.equal(await home.getByRole('button', { name: 'Mostrar en esta sesión', exact: true }).isDisabled(), true);
    assert.equal(await page.locator('[data-profile="guarderia"]').getByRole('link', { name: /Ver perfil público/ }).count(), 1);
    await page.setViewportSize({ width: 320, height: 900 });
    await audit(page, 'publication-management', report, true);
    await privacy(page, report);
    assert.equal(await page.evaluate(async () => (await indexedDB.databases()).length), 0);
    assert.deepEqual(report.httpErrors, []);
    await page.locator('[data-profile="guarderia"]').getByRole('link', { name: /Ver perfil público/ }).click();
    await page.reload();
    assert.ok(!(await page.locator('main').innerText()).includes(title('guarderia')), 'Reload clears publication');
    assert.equal(await page.getByRole('button', { name: 'Solicitar reserva', exact: true }).count(), 0);
    report.checks.push('Unpublish/edit invalidation isolate modalities; unsafe free text omitted in preview and blocks session publication; no storage, identity leaks, HTTP/JS errors or mutations; reload clears snapshots');
    report.passed = true;
  } catch (error) { report.failure = error.stack; process.exitCode = 1; }
  finally { save('publication', report); console.log(JSON.stringify({ passed: report.passed, failure: report.failure, audits: report.audits.length, errors: report.errors, httpErrors: report.httpErrors }, null, 2)); await browser.close(); }
}
if (require.main === module) run();
module.exports = { fillProfile };
