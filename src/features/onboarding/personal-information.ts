export const documentTypes = [
  { value: "CC", label: "Cédula de ciudadanía" },
  { value: "CE", label: "Cédula de extranjería" },
  { value: "TI", label: "Tarjeta de identidad" },
  { value: "PA", label: "Pasaporte" },
  { value: "PPT", label: "Permiso por Protección Temporal" },
] as const;
export type DocumentType = typeof documentTypes[number]["value"];
export type ProviderType = "natural" | "legal";
export type IdentityDetails = { firstName: string; lastName: string; documentType: DocumentType | ""; documentNumber: string };
export type ContactDetails = { email: string; phone: string; department: string; municipality: string };
export type NaturalPerson = ContactDetails & { businessType: "natural"; identity: IdentityDetails };
export type LegalPerson = ContactDetails & { businessType: "legal"; companyName: string; nit: string; verificationDigit: string; representative: IdentityDetails };
export type PersonalInfo = NaturalPerson | LegalPerson;
export type PersonalField = keyof ContactDetails | "companyName" | "nit" | "verificationDigit" | `${"identity" | "representative"}.${keyof IdentityDetails}`;
export type PersonalErrors = Partial<Record<PersonalField, string>>;

const emptyIdentity = (): IdentityDetails => ({ firstName: "", lastName: "", documentType: "", documentNumber: "" });
export function createPersonalInfo(): NaturalPerson {
  return { businessType: "natural", identity: emptyIdentity(), email: "", phone: "", department: "", municipality: "" };
}
export function switchProviderType(personal: PersonalInfo, businessType: ProviderType): PersonalInfo {
  if (personal.businessType === businessType) return personal;
  const { email, phone, department, municipality } = personal;
  const contact = { email, phone, department, municipality };
  return businessType === "natural" ? { ...contact, businessType, identity: emptyIdentity() }
    : { ...contact, businessType, companyName: "", nit: "", verificationDigit: "", representative: emptyIdentity() };
}
export function providerDisplayName(personal: PersonalInfo): string {
  return personal.businessType === "legal" ? personal.companyName.trim() : `${personal.identity.firstName} ${personal.identity.lastName}`.trim();
}
export function maskIdentification(value: string): string {
  return value.length > 4 ? `••••${value.slice(-4)}` : "••••";
}

// Arithmetic consistency only; never grants identity or tax-registration verification.
// DIAN OA 4/1989, annex 3; source and acceptance limits documented in docs/onboarding-identificacion.md.
export function nitCheckDigit(nit: string): string | null {
  if (!/^\d{9}$/.test(nit) || /^0+$/.test(nit)) return null;
  const weights = [41, 37, 29, 23, 19, 17, 13, 7, 3];
  const remainder = [...nit].reduce((sum, digit, index) => sum + Number(digit) * weights[index], 0) % 11;
  return String(remainder < 2 ? remainder : 11 - remainder);
}
export function validatePersonalInfo(personal: PersonalInfo): PersonalErrors {
  const errors: PersonalErrors = {};
  const validName = (value: string) => value.trim().length <= 80 && /\p{L}/u.test(value) && /^[\p{L}\p{M} .’'-]+$/u.test(value);
  function identity(value: IdentityDetails, prefix: "identity" | "representative") {
    if (!validName(value.firstName)) errors[`${prefix}.firstName`] = "Ingresa los nombres como aparecen en el documento.";
    if (!validName(value.lastName)) errors[`${prefix}.lastName`] = "Ingresa los apellidos como aparecen en el documento.";
    if (!documentTypes.some((item) => item.value === value.documentType)) errors[`${prefix}.documentType`] = "Selecciona un tipo de documento.";
    const validNumber = value.documentType === "PA" ? /^[a-zA-Z0-9]{3,20}$/.test(value.documentNumber) : /^\d{1,15}$/.test(value.documentNumber) && !/^0+$/.test(value.documentNumber);
    if (!validNumber) errors[`${prefix}.documentNumber`] = value.documentType === "PA" ? "Ingresa entre 3 y 20 letras o números, sin espacios." : "Ingresa el número de documento con hasta 15 dígitos, sin puntos ni espacios.";
  }
  if (personal.businessType === "natural") identity(personal.identity, "identity");
  else {
    if (!personal.companyName.trim() || personal.companyName.trim().length > 160 || !/[\p{L}\p{N}]/u.test(personal.companyName)) errors.companyName = "Ingresa la razón social completa.";
    const expectedDigit = nitCheckDigit(personal.nit);
    if (expectedDigit === null) errors.nit = "Ingresa los 9 dígitos del NIT, sin puntos ni guion.";
    if (!/^\d$/.test(personal.verificationDigit)) errors.verificationDigit = "Ingresa un dígito de verificación del 0 al 9.";
    else if (expectedDigit !== null && personal.verificationDigit !== expectedDigit) errors.verificationDigit = "Revisa el NIT y su dígito de verificación: no coinciden.";
    identity(personal.representative, "representative");
  }
  if (personal.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personal.email)) errors.email = "Ingresa un correo electrónico válido.";
  if (!/^[+\d ()-]+$/.test(personal.phone) || !/^\d{7,15}$/.test(personal.phone.replace(/\D/g, ""))) errors.phone = "Ingresa un celular válido con entre 7 y 15 dígitos.";
  for (const field of ["department", "municipality"] as const) {
    const value = personal[field].trim();
    if (!value || value.length > 80 || !/\p{L}/u.test(value) || !/^[\p{L}\p{M} .’'()-]+$/u.test(value)) errors[field] = field === "department" ? "Ingresa tu departamento." : "Ingresa tu municipio.";
  }
  return errors;
}
