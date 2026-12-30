const { launch, audit, save, watch, privacy, base, assert } = require('./helpers.cjs');
const names = ['Cuidado a domicilio', 'Hogar de cuidado', 'Guardería u hotel'];
const widths = [320, 360, 390, 768, 1024, 1440];
async function fillPersonal(page) {
  const { natural } = require('./personal-fixtures.cjs');
  for (const [label, value] of [['Nombres', natural.identity.firstName], ['Apellidos', natural.identity.lastName], ['Correo electrónico', natural.email], ['Celular', natural.phone], ['Departamento', natural.department], ['Municipio', natural.municipality], ['Número de documento', natural.identity.documentNumber]]) await page.getByLabel(label, { exact: true }).fill(value);
  await page.getByLabel('Tipo de documento', { exact: true }).selectOption(natural.identity.documentType);
}
async function reviewContact(page) {
  assert.match(await page.locator('h1').innerText(), /Revisemos tus datos/);
  assert.equal(await page.locator('#verification-code, input[type="password"]').count(), 0);
  assert.equal(await page.getByRole('button', { name: /crear cuenta|verificar|comprobar código/i }).count(), 0);
  assert.doesNotMatch(await page.locator('main').innerText(), /correo verificado|cuenta creada|\b123456\b/i);
}
async function continueStep(page) { await page.getByRole('button', { name: /^Continuar/ }).click(); }
async function seed(page, all = true) {
  await page.goto(base + '/registro/prestador');
  for (const name of all ? names : names.slice(0, 1)) await page.getByRole('checkbox', { name: new RegExp(name) }).check();
  await continueStep(page); await fillPersonal(page); await continueStep(page); await reviewContact(page); await continueStep(page);
  await page.getByRole('button', { name: 'Completar perfiles después' }).click();
  await page.getByRole('button', { name: 'Ver resumen' }).click();
}
async function main() {
  const { browser, page } = await launch();
  const report = { audits: [], combinations: [], checks: [] }; watch(page, report);
  async function auditWidths(name) {
    for (const width of widths) { await page.setViewportSize({ width, height: 900 }); await audit(page, name, report, width === 320 || width === 1440); }
  }
  try {
    await page.goto(base);
    await page.getByRole('link', { name: 'Ofrecer mis servicios', exact: true }).first().click();
    await page.waitForURL('**/registro/prestador');
    await continueStep(page);
    assert.match(await page.locator('.field-error[role=alert]').innerText(), /Selecciona al menos/);
    for (let mask = 1; mask < 8; mask++) {
      for (let index = 0; index < 3; index++) await page.getByRole('checkbox', { name: new RegExp(names[index]) }).setChecked(Boolean(mask & (1 << index)));
      const count = names.filter((_, i) => mask & (1 << i)).length;
      assert.equal(await page.locator('input[name="modalities"]:checked').count(), count);
      assert.equal((await page.getByTestId('selection-price').innerText()).replace(/[^0-9]/g, ''), String([49000, 69000, 89000][count - 1]));
      report.combinations.push({ mask, count, correctPrice: true });
    }
    await auditWidths('modalidades');
    await continueStep(page);
    await continueStep(page);
    assert.match(await page.locator('h1').innerText(), /conocerte/);
    await fillPersonal(page);
    await page.getByLabel('Celular', { exact: true }).fill('       ');
    await continueStep(page);
    assert.match(await page.locator('h1').innerText(), /conocerte/, 'Invalid phone rejected');
    await page.getByLabel('Celular', { exact: true }).fill('3000000000');
    await auditWidths('datos-personales');
    await continueStep(page);
    await reviewContact(page);
    assert.match(await page.locator('.account-details').innerText(), /lucia@example.com/);
    await auditWidths('revision-datos');
    await continueStep(page);
    await page.getByLabel('Nombre público', { exact: true }).fill('Domicilio de ejemplo');
    await page.getByRole('button', { name: 'Hogar de cuidado', exact: true }).click();
    assert.equal(await page.getByLabel('Nombre público', { exact: true }).inputValue(), '');
    await page.getByLabel('Nombre público', { exact: true }).fill('Hogar de ejemplo');
    await page.getByRole('button', { name: 'Cuidado a domicilio', exact: true }).click();
    assert.equal(await page.getByLabel('Nombre público', { exact: true }).inputValue(), 'Domicilio de ejemplo');
    await auditWidths('perfiles-iniciales');
    await page.getByRole('button', { name: 'Anterior', exact: true }).click();
    await page.getByRole('button', { name: 'Anterior', exact: true }).click();
    assert.equal(await page.getByLabel('Nombres', { exact: true }).inputValue(), 'Persona');
    await page.getByLabel('Correo electrónico', { exact: true }).fill('otro@example.com');
    await continueStep(page); await reviewContact(page);
    assert.match(await page.locator('.account-details').innerText(), /otro@example.com/, 'Review reflects edited email without verifying it');
    await continueStep(page);
    await page.getByRole('button', { name: 'Completar perfiles después' }).click();
    assert.match(await page.getByTestId('basic-price').innerText(), /89.000/);
    assert.match(await page.getByTestId('premium-price').innerText(), /159.000/);
    assert.equal(await page.getByRole('button', { name: 'Premium · Próximamente' }).isDisabled(), true);
    assert.match(await page.locator('.pay-today').innerText(), /\$0 COP/);
    await auditWidths('membresias');
    await page.getByRole('button', { name: 'Ver resumen' }).click();
    assert.equal(await page.locator('.summary-profiles li').count(), 3);
    assert.match(await page.locator('.summary-profiles').innerText(), /Domicilio de ejemplo/);
    assert.match(await page.locator('.summary-profiles').innerText(), /Hogar de ejemplo/);
    await auditWidths('bienvenida');
    await privacy(page, report);
    report.checks.push('CTA, seven combinations, six steps, invalid phone, back navigation, contact review without account or verification simulation, isolated profiles, skip configuration, pricing, no storage/submission');
    report.passed = true;
  } catch (error) { report.failure = error.stack; process.exitCode = 1; }
  finally { save('onboarding', report); console.log(JSON.stringify({ passed: report.passed, failure: report.failure, audits: report.audits.length, errors: report.errors }, null, 2)); await browser.close(); }
}
module.exports = { seed, fillPersonal, reviewContact, continueStep, names, widths };
if (require.main === module) main();
