// Synthetic fixtures only. No identifier was copied from a person, company or registry.
const contact = { email: 'lucia@example.com', phone: '3000000000', department: 'Departamento Imaginario', municipality: 'Municipio Ficticio' };
const natural = { ...contact, businessType: 'natural', identity: { firstName: 'Persona', lastName: 'Ejemplo', documentType: 'CC', documentNumber: '0000000042' } };
const legal = { ...contact, businessType: 'legal', companyName: 'Empresa Ficticia Nidú SAS', nit: '000000015', verificationDigit: '0', representative: { firstName: 'Representante', lastName: 'Ficticio', documentType: 'PA', documentNumber: 'FICTICIO0077' } };
module.exports = { contact, natural, legal };
