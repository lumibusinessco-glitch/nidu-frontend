const path = require('node:path');
const { launch, audit, save, watch, privacy, base, root, assert } = require('./helpers.cjs');
const { seed, widths } = require('./onboarding.cjs');
(async () => {
  const { browser, page } = await launch();
  const report = { audits: [], checks: [] }; watch(page, report);
  const goProfiles = async () => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator('#business-navigation a[href="/negocio/perfiles"]').click();
    await page.waitForURL('**/negocio/perfiles');
  };
  try {
    await seed(page);
    await page.getByRole('link', { name: 'Ir a mi panel' }).click();
    await page.waitForURL('**/negocio');
    for (const id of ['domicilio', 'hogar', 'guarderia']) {
      await goProfiles();
      await page.locator('[data-profile="' + id + '"]').getByRole('link', { name: /^Editar perfil/ }).click();
      await page.waitForURL('**/negocio/perfiles/' + id);
      assert.equal(await page.getByLabel('Nombre público', { exact: true }).inputValue(), '', 'Other profiles stay independent');
      await page.getByLabel('Nombre público', { exact: true }).fill('Cuidado de ejemplo ' + id);
      await page.getByRole('textbox', { name: 'Presentación', exact: true }).fill('Acompañamiento atento para gatos y conejos.\nBorrador de prueba.');
      await page.getByLabel('Ciudad', { exact: true }).fill('Bogotá');
      await page.getByLabel('Experiencia', { exact: true }).fill('Tres años de experiencia');
      await page.getByRole('checkbox', { name: 'Gatos', exact: true }).check();
      await page.getByRole('checkbox', { name: 'Conejos', exact: true }).check();
      if (id === 'domicilio') {
        await page.getByLabel('Fotografías del perfil').setInputFiles({ name: 'not-image.txt', mimeType: 'text/plain', buffer: Buffer.from('not an image') });
        assert.match(await page.locator('.field-error[role="alert"]').innerText(), /JPG, PNG o WebP/);
      }
      await page.getByLabel('Fotografías del perfil').setInputFiles(path.join(root, 'public/brand/cat.webp'));
      assert.equal(await page.locator('.local-photo-grid img').count(), 1);
      assert.match(await page.locator('.local-photo-grid img').getAttribute('src'), /^blob:/);
      await page.getByRole('button', { name: 'Añadir servicio', exact: true }).click();
      await page.getByLabel('Nombre del servicio 1', { exact: true }).fill('Cuidado principal ' + id);
      await page.getByLabel('Tarifa COP 1', { exact: true }).fill('35000');
      await page.getByLabel('Unidad de cobro 1').selectOption(id === 'domicilio' ? 'visita' : 'día');
      await page.getByRole('button', { name: 'Añadir servicio', exact: true }).click();
      await page.getByLabel('Nombre del servicio 2', { exact: true }).fill('Servicio deshabilitado ' + id);
      await page.getByLabel('Tarifa COP 2', { exact: true }).fill('55000');
      await page.getByLabel('Unidad de cobro 2').selectOption('noche');
      await page.getByRole('checkbox', { name: 'Servicio 2 habilitado' }).uncheck();
      if (id === 'domicilio') {
        await page.getByLabel('Zonas de desplazamiento').fill('Chapinero y Teusaquillo');
        await page.getByLabel('Duración de las visitas (minutos)').fill('60');
      } else {
        await page.getByLabel(id === 'hogar' ? 'Características de vivienda y espacios' : 'Descripción de instalaciones y espacios').fill('Espacios separados de descanso y juego, con supervisión.');
        await page.getByLabel('Capacidad de mascotas').fill('4');
        await page.getByLabel('Condiciones de atención').fill('Entrevista previa para conocer las necesidades de cada mascota.');
      }
      await page.getByRole('checkbox', { name: 'Lunes', exact: true }).check();
      await page.getByRole('checkbox', { name: 'Miércoles', exact: true }).check();
      await page.getByLabel('Hora de inicio').fill('18:00');
      assert.match(await page.locator('.field-error[role="alert"]').innerText(), /posterior/);
      await page.getByLabel('Hora de inicio').fill('08:00');
      await page.getByLabel('Hora de fin').fill('18:00');
      await page.getByLabel('Fecha para bloquear').fill('2030-05-20');
      await page.getByRole('button', { name: 'Bloquear fecha', exact: true }).click();
      await page.getByLabel('Fecha para bloquear').fill('2030-05-20');
      assert.equal(await page.getByRole('button', { name: 'Bloquear fecha', exact: true }).isDisabled(), true);
      await page.getByRole('button', { name: 'Quitar fecha bloqueada 2030-05-20' }).click();
      assert.equal(await page.locator('.blocked-dates li').count(), 0);
      await page.getByRole('button', { name: 'Bloquear fecha', exact: true }).click();
      await page.getByRole('checkbox', { name: 'He revisado la información y los requisitos de este perfil.' }).check();
      assert.equal(await page.locator('#editor-progress').getAttribute('value'), '100');
      assert.equal(await page.getByRole('button', { name: 'Publicar perfil', exact: true }).isDisabled(), true);
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        await audit(page, 'editor-' + id, report, width === 320 || width === 1440);
      }
      await page.getByRole('link', { name: 'Vista previa privada', exact: true }).click();
      await page.waitForURL('**/vista-previa');
      assert.equal(await page.locator('h1').innerText(), 'Cuidado de ejemplo ' + id);
      assert.match(await page.locator('.public-services').innerText(), /35.000/);
      assert.doesNotMatch(await page.locator('.public-services').innerText(), /Servicio deshabilitado/);
      assert.equal(await page.getByRole('table', { name: /^Disponibilidad de/ }).count(), 1); // Date exception behavior is covered by publication.cjs using a current date.
      assert.equal(await page.locator('.public-gallery img').count(), 1);
      assert.equal(await page.getByRole('button', { name: 'Solicitar reserva', exact: true }).isDisabled(), true);
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        await audit(page, 'preview-' + id, report, width === 320 || width === 1440);
      }
      await page.getByRole('link', { name: 'Volver a configurar' }).click();
      assert.equal(await page.getByLabel('Nombre público', { exact: true }).inputValue(), 'Cuidado de ejemplo ' + id);
      await page.getByRole('checkbox', { name: 'Servicio 2 habilitado' }).check();
      await page.getByRole('link', { name: 'Vista previa privada', exact: true }).click();
      assert.match(await page.locator('.public-services').innerText(), /55.000/);
      await page.getByRole('link', { name: 'Volver a configurar' }).click();
      await page.getByRole('button', { name: 'Eliminar servicio 2', exact: true }).click();
      assert.equal(await page.locator('.service-editor-card').count(), 1);
      if (id === 'domicilio') {
        await page.getByRole('button', { name: 'Eliminar fotografía 1', exact: true }).click();
        assert.equal(await page.locator('.local-photo-grid img').count(), 0);
        assert.notEqual(await page.locator('#editor-progress').getAttribute('value'), '100');
        await page.getByLabel('Fotografías del perfil').setInputFiles(path.join(root, 'public/brand/cat.webp'));
      }
      report.checks.push(id + ': independent fields, local photo, service add/edit/toggle/remove, valid availability and date exceptions, private preview, 100% draft still cannot publish');
    }
    await goProfiles();
    for (const id of ['domicilio', 'hogar', 'guarderia']) assert.match(await page.locator('[data-profile="' + id + '"]').innerText(), new RegExp('Cuidado de ejemplo ' + id));
    await page.locator('#business-navigation a[href="/negocio/agenda"]').click();
    await page.getByRole('link', { name: 'Agenda · Hogar', exact: true }).click();
    await page.waitForURL('**/negocio/perfiles/hogar#disponibilidad');
    await page.waitForFunction(() => document.activeElement.id === 'disponibilidad');
    await privacy(page, report);
    await page.reload();
    assert.match(await page.locator('h1').innerText(), /aún no tiene un borrador/);
    assert.equal(await page.locator('input[type="file"]').count(), 0);
    report.checks.push('Dashboard reflects three separate edited profiles; agenda anchor works; reload discards draft/photos');
    report.passed = true;
  } catch (error) { report.failure = error.stack; process.exitCode = 1; }
  finally { save('editor', report); console.log(JSON.stringify({ passed: report.passed, failure: report.failure, audits: report.audits.length, errors: report.errors }, null, 2)); await browser.close(); }
})();
