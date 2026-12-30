const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const { natural, legal } = require('./personal-fixtures.cjs');
const source = fs.readFileSync(path.join(__dirname, '../../../src/features/onboarding/personal-information.ts'), 'utf8');
const mod = { exports: {} };
new Function('module', 'exports', ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(mod, mod.exports);
const { validatePersonalInfo: validate, switchProviderType: switchType, nitCheckDigit, maskIdentification, documentTypes, createPersonalInfo } = mod.exports;
let assertions = 0;
function check(info, field) { assert.ok(validate(info)[field], field); assertions++; }
const report = { passed: false, checks: [] };
try {
 assert.deepEqual(validate({ ...natural, identity: { ...natural.identity, firstName: "María-José", lastName: "D’Ávila" } }), {}); assertions++;
 for (const fixture of [natural, legal]) { assert.deepEqual(validate(fixture), {}); assertions++; }
 for (const field of ['email', 'phone', 'department', 'municipality']) for (const fixture of [natural, legal]) {
  for (const value of ['', '   ']) check({ ...fixture, [field]: value }, field);
 }
 for (const field of ['firstName', 'lastName', 'documentType', 'documentNumber']) {
  check({ ...natural, identity: { ...natural.identity, [field]: '' } }, 'identity.'+field);
  check({ ...legal, representative: { ...legal.representative, [field]: '' } }, 'representative.'+field);
 }
 for (const field of ['companyName', 'nit', 'verificationDigit']) check({ ...legal, [field]: '' }, field);
 for (const field of ['firstName', 'lastName']) for(const value of [' ', '12345', '.--', 'A'.repeat(81)]) check({ ...natural, identity: { ...natural.identity, [field]: value } }, 'identity.'+field);
 check({ ...natural, email: 'ficticio@' }, 'email');
 check({ ...legal, email: 'ficticio@example.com extra' }, 'email');
 for (const value of ['abc1234567', '123', '1'.repeat(16)]) check({ ...natural, phone: value }, 'phone');
 for (const field of ['department', 'municipality']) for (const value of ['123', 'X'.repeat(81)]) check({ ...legal, [field]: value }, field);
 for (const type of documentTypes) {
  const number = type.value === 'PA' ? 'FICTICIO0042' : '0000000042';
  assert.deepEqual(validate({ ...natural, identity: { ...natural.identity, documentType: type.value, documentNumber: number } }), {}); assertions++;
  check({ ...natural, identity: { ...natural.identity, documentType: type.value, documentNumber: '###' } }, 'identity.documentNumber');
 }
 check({ ...natural, identity: { ...natural.identity, documentType: 'UNKNOWN' } }, 'identity.documentType');
 for (const number of ['0000', 'ABC123', '00 42', '1'.repeat(16)]) check({ ...natural, identity: { ...natural.identity, documentNumber: number } }, 'identity.documentNumber');
 for (const nit of ['000000000', '00000001', '0000000011', '000.000.015', '00000001A']) check({ ...legal, nit }, 'nit');
 for (const digit of ['00', 'A', '1']) check({ ...legal, verificationDigit: digit }, 'verificationDigit');
 // Independent arithmetic vectors: 15 -> 7 + 5*3 = 22; 4 -> 12; 1 -> 3.
 for (const [nit, digit] of [['000000015', '0'], ['000000004', '1'], ['000000001', '8']]) {
  assert.equal(nitCheckDigit(nit), digit); assert.deepEqual(validate({ ...legal, nit, verificationDigit: digit }), {}); assertions += 2;
 }
 const switched = switchType(natural, 'legal');
 assert.equal(switched.email, natural.email); assert.equal(switched.municipality, natural.municipality);
 assert.equal('identity' in switched, false); assert.equal(switched.representative.documentNumber, '');
 const back = switchType(legal, 'natural'); assert.equal('nit' in back, false); assert.equal('representative' in back, false); assert.equal(back.identity.documentNumber, '');
 assert.equal(switchType(natural, 'natural'), natural); assertions += 8;
 assert.equal(maskIdentification(natural.identity.documentNumber), '••••0042'); assert.equal(maskIdentification('42'), '••••'); assertions += 2;
 const first = createPersonalInfo(), second = createPersonalInfo(); first.identity.firstName = 'Persona'; assert.equal(second.identity.firstName, ''); assertions++;
 assert.equal('documentNumber' in first, false); assert.equal('verified' in legal, false); assertions += 2;
 report.passed = true; report.assertions = assertions;
 report.checks.push('Both provider variants, required fields, format/length, Unicode names, five document types, synthetic NIT arithmetic vectors (0/1/other remainder), no coercion of leading zeros, switching isolation, masked summaries and independent defaults');
} catch(error) { report.failure = error.stack; process.exitCode = 1; }
fs.writeFileSync(path.join(__dirname, 'personal-model-report.json'), JSON.stringify(report, null, 2)); console.log(JSON.stringify(report, null, 2));
