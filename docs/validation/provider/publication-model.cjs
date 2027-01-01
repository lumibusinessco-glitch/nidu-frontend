// Synthetic values only. Pure domain checks; no browser or network.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '../../..');
const cache = new Map();
function load(file) {
  const filename = path.resolve(root, file);
  if (cache.has(filename)) return cache.get(filename);
  const output = ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const mod = { exports: {} };
  new Function('require', 'module', 'exports', output)(id => id.startsWith('@/') ? load(`src/${id.slice(2)}.ts`) : id.startsWith('.') ? load(path.resolve(path.dirname(filename), id + '.ts')) : require(id), mod, mod.exports);
  cache.set(filename, mod.exports); return mod.exports;
}
const { createProfile } = load('src/features/care-profiles/model.ts');
const { canPublish, membershipPrice } = load('src/features/membership/model.ts');
const { toPublicProfile, canShowInSession, containsPrivateContent, shareableProfileSummary } = load('src/features/care-profiles/public-profile-model.ts');
const report = { date: new Date().toISOString(), checks: [], passed: false };
try {
  for (const id of ['domicilio', 'hogar', 'guarderia']) {
    const p = createProfile(id);
    assert.equal(canShowInSession(p), false);
    Object.assign(p, { publicName: 'Cuidado Sereno', description: 'Cuidado atento para cada mascota', city: 'Ciudad Imaginaria', generalArea: 'Zona norte', species: ['Gatos'], sizes: [], experience: 'Tres años', photos: [{ id: 'photo', name: 'privado@example.com.webp', url: 'blob:synthetic' }], services: [{ id: 'one', name: 'Cuidado diario', enabled: true, price: '35000', unit: 'día' }, { id: 'two', name: 'No visible', enabled: false, price: '50000', unit: 'noche' }], coverage: 'Sector norte', visitDuration: '60', facilities: 'Espacios de descanso y juego', capacity: '4', conditions: 'Encuentro previo', availability: { days: ['Lunes'], start: '08:00', end: '18:00', blockedDates: ['2030-05-20'] }, requirementsAccepted: true });
    assert.equal(canShowInSession(p), true);
    for (const [membership, verified, result] of [['inactive', false, false], ['inactive', true, false], ['active', false, false], ['active', true, true]]) assert.equal(canPublish(p, membership, verified), result);
    const dto = toPublicProfile(p);
    assert.equal(dto.services.length, 1);
    assert.equal(dto.services[0].price, 35000);
    assert.equal(dto.photos[0].name, undefined);
    for (const key of ['personal', 'email', 'phone', 'nit', 'identity', 'documentNumber', 'status', 'requirementsAccepted', 'address', 'whatsapp']) assert.equal(Object.hasOwn(dto, key), false);
    assert.doesNotMatch(JSON.stringify(dto), /privado@example.com|No visible/);
    p.description = 'Modificado'; p.species.push('Perros'); p.availability.days.push('Martes'); p.photos[0].url = 'blob:changed'; p.services[0].price = '45000';
    assert.equal(dto.description, 'Cuidado atento para cada mascota'); assert.deepEqual(dto.species, ['Gatos']); assert.deepEqual(dto.availability.days, ['Lunes']); assert.equal(dto.photos[0].url, 'blob:synthetic'); assert.equal(dto.services[0].price, 35000);
    assert.doesNotMatch(shareableProfileSummary(dto), /https?:|blob:|example.com/);
    p.description = 'Mi código privado es FICTICIO0077';
    assert.equal(canShowInSession(p, ['FICTICIO0077']), false);
    assert.equal(toPublicProfile(p, ['FICTICIO0077']).description, '');
    p.description = 'Cuidado atento'; p.services[0].price = '0'; assert.equal(canShowInSession(p), false);
    report.checks.push(id + ': completeness, unchanged membership/verification gates, allowlist privacy, enabled services, detached snapshot, private token blocking');
  }
  for (const text of ['hola@example.com', '300 000 0000', '+57 (300) 000-0000', 'https://example.com', 'www.example.com', 'example.com', '@cuidador', 'WhatsApp', 'Calle 123 # 4-56', 'Carrera 15', 'Apartamento 402', 'NIT: 000000015', 'Cédula 0000000042']) assert.equal(containsPrivateContent(text), true, text);
  for (const text of ['Zona norte', 'Tres años cuidando mascotas', 'Jardín, sala de descanso y juegos', 'Capacidad para 4 mascotas']) assert.equal(containsPrivateContent(text), false, text);
  assert.equal(membershipPrice('basic', 3), 89000); assert.equal(membershipPrice('premium', 3), 159000);
  report.checks.push('Recognizable contact/address patterns rejected; ordinary public copy allowed; pricing unchanged');
  report.passed = true;
} catch (error) { report.failure = error.stack; process.exitCode = 1; }
fs.writeFileSync(path.join(__dirname, 'publication-model-report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
