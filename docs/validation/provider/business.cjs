const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '../../..');
const cache = new Map();
function load(relative) {
  const filename = path.join(root, relative);
  if (cache.has(filename)) return cache.get(filename);
  const source = fs.readFileSync(filename, 'utf8');
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const mod = { exports: {} };
  new Function('require', 'module', 'exports', output)((id) => id.startsWith('@/') ? load(`src/${id.slice(2)}.ts`) : require(id), mod, mod.exports);
  cache.set(filename, mod.exports);
  return mod.exports;
}
const profiles = load('src/features/care-profiles/model.ts');
const membership = load('src/features/membership/model.ts');
const expected = { basic: [49000, 69000, 89000], premium: [99000, 129000, 159000] };
const report = { combinations: [], publication: [], passed: false };
try {
  for (let mask = 1; mask < 8; mask++) {
    const selection = ['domicilio', 'hogar', 'guarderia'].filter((_, index) => mask & (1 << index));
    const deduped = profiles.uniqueModalities([...selection, ...selection]);
    assert.deepEqual(deduped, selection);
    for (const plan of ['basic', 'premium']) {
      assert.equal(membership.membershipPrice(plan, selection.length), expected[plan][selection.length - 1]);
      assert.equal(membership.membershipBreakdown(plan, selection.length).reduce((a, b) => a + b, 0), expected[plan][selection.length - 1]);
    }
    report.combinations.push({ selection, basic: membership.membershipPrice('basic', selection.length), premium: membership.membershipPrice('premium', selection.length), duplicatesPrevented: true });
  }
  for (const count of [-1, 0.5, 4, NaN]) assert.throws(() => membership.membershipPrice('basic', count), RangeError);
  assert.equal(membership.membershipPrice('basic', 0), 0);
  assert.equal(membership.membershipPlans.premium.available, false);
  const first = profiles.createProfile('domicilio');
  const second = profiles.createProfile('hogar');
  first.species.push('Gatos');
  assert.deepEqual(second.species, []);
  for (const modality of ['domicilio', 'hogar', 'guarderia']) {
    const profile = profiles.createProfile(modality);
    assert.equal(profiles.profileProgress(profile), 0);
    assert.equal(membership.canPublish(profile, 'active', true), false);
    Object.assign(profile, { publicName: 'Ejemplo de prueba', description: 'Descripción de prueba', city: 'Bogotá', species: ['Gatos'], experience: 'Dos años', photos: [{ id: 'photo', name: 'Ejemplo', url: 'blob:local' }], services: [{ id: 's', name: 'Cuidado', enabled: true, price: '25000', unit: 'visita' }], coverage: 'Chapinero', visitDuration: '60', facilities: 'Espacios separados', capacity: '2', conditions: 'Entrevista previa', availability: { days: ['Lunes'], start: '09:00', end: '17:00' }, requirementsAccepted: true });
    assert.equal(profiles.profileProgress(profile), 100);
    for (const [status, verified, allowed] of [['inactive', false, false], ['inactive', true, false], ['active', false, false], ['active', true, true]]) assert.equal(membership.canPublish(profile, status, verified), allowed);
    profile.services[0].enabled = false;
    assert.equal(membership.canPublish(profile, 'active', true), false);
    profile.services[0].enabled = true;
    profile.services.push({ id: 'invalid', name: '', enabled: true, price: '10000', unit: 'día' });
    assert.equal(membership.canPublish(profile, 'active', true), false, 'An invalid enabled service blocks publication even alongside a valid service');
    profile.services.pop();
    for (const price of ['-1', 'Infinity', '0', '1.5', 'not-a-price']) {
      profile.services[0].price = price;
      assert.equal(membership.canPublish(profile, 'active', true), false);
    }
    profile.services[0].price = '25000';
    profile.availability.end = '08:00';
    assert.equal(membership.canPublish(profile, 'active', true), false);
    report.publication.push({ modality, requirementsAndMembershipAndVerificationChecked: true });
  }
  report.passed = true;
} catch (error) { report.failure = error.stack; process.exitCode = 1; }
fs.writeFileSync(path.join(__dirname, 'business-report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
