import { Field } from "@/components/ui/form-field";
import { useDemo } from "./demo-state";
import { documentTypes, switchProviderType, type DocumentType, type IdentityDetails, type PersonalErrors, type PersonalField, type PersonalInfo } from "./personal-information";

function IdentityFields({ value, prefix, errors, onChange }: {
  value: IdentityDetails;
  prefix: "identity" | "representative";
  errors: PersonalErrors;
  onChange: (value: IdentityDetails, field: keyof IdentityDetails) => void;
}) {
  const representative = prefix === "representative";
  const typeId = `${prefix}.documentType` as const;
  return <div className="form-grid">
    <Field label={representative ? "Nombres del representante legal" : "Nombres"} id={`${prefix}.firstName`} autoComplete="off" maxLength={80} required value={value.firstName} error={errors[`${prefix}.firstName`]} onChange={(event) => onChange({ ...value, firstName: event.target.value }, "firstName")} />
    <Field label={representative ? "Apellidos del representante legal" : "Apellidos"} id={`${prefix}.lastName`} autoComplete="off" maxLength={80} required value={value.lastName} error={errors[`${prefix}.lastName`]} onChange={(event) => onChange({ ...value, lastName: event.target.value }, "lastName")} />
    <div className="field"><label htmlFor={typeId}>{representative ? "Tipo de documento del representante" : "Tipo de documento"}</label>
      <select id={typeId} required value={value.documentType} aria-invalid={errors[typeId] ? true : undefined} aria-describedby={errors[typeId] ? `${typeId}-error` : undefined} onChange={(event) => onChange({ ...value, documentType: event.target.value as DocumentType | "" }, "documentType")}>
        <option value="">Selecciona tu documento</option>{documentTypes.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
      </select>{errors[typeId] && <p className="field-error" id={`${typeId}-error`}>{errors[typeId]}</p>}
    </div>
    <Field label={representative ? "Número de documento del representante" : "Número de documento"} id={`${prefix}.documentNumber`} type="text" inputMode={value.documentType === "PA" ? "text" : "numeric"} autoComplete="off" spellCheck={false} maxLength={20} required value={value.documentNumber} error={errors[`${prefix}.documentNumber`]} hint={value.documentType === "PA" ? "Letras y números, sin espacios." : "Sin puntos ni espacios."} onChange={(event) => onChange({ ...value, documentNumber: event.target.value }, "documentNumber")} />
  </div>;
}

export function PersonalStep({ errors, onEdit }: { errors: PersonalErrors; onEdit: (field?: PersonalField) => void }) {
  const { state, setState } = useDemo();
  const personal = state.personal;
  function change(value: PersonalInfo, field?: PersonalField) {
    setState((current) => ({ ...current, personal: value }));
    onEdit(field);
    if (field === "nit") onEdit("verificationDigit");
  }
  return <div className="form-stack personal-fields">
    <p className="muted">Cuéntanos quién ofrece el cuidado. La información de identificación no aparece en tus perfiles públicos.</p>
    <fieldset className="choice-field"><legend>Tipo de prestador</legend><div className="choice-row">
      <label className="check-pill"><input type="radio" name="businessType" value="natural" checked={personal.businessType === "natural"} onChange={() => change(switchProviderType(personal, "natural"))} />Persona natural</label>
      <label className="check-pill"><input type="radio" name="businessType" value="legal" checked={personal.businessType === "legal"} onChange={() => change(switchProviderType(personal, "legal"))} />Persona jurídica</label>
    </div></fieldset>
    {personal.businessType === "natural" ? <fieldset className="choice-field form-stack"><legend>Tu identificación</legend>
      <IdentityFields value={personal.identity} prefix="identity" errors={errors} onChange={(identity, field) => change({ ...personal, identity }, field === "documentType" ? undefined : `identity.${field}`)} />
    </fieldset> : <>
      <fieldset className="choice-field form-stack"><legend>Datos de la empresa</legend>
        <Field label="Razón social" id="companyName" autoComplete="off" maxLength={160} required value={personal.companyName} error={errors.companyName} onChange={(event) => change({ ...personal, companyName: event.target.value }, "companyName")} />
        <div className="form-grid">
          <Field label="NIT" id="nit" type="text" inputMode="numeric" autoComplete="off" spellCheck={false} maxLength={9} required hint="9 dígitos, sin puntos ni guion." value={personal.nit} error={errors.nit} onChange={(event) => change({ ...personal, nit: event.target.value }, "nit")} />
          <Field label="Dígito de verificación" id="verificationDigit" type="text" inputMode="numeric" autoComplete="off" maxLength={1} required value={personal.verificationDigit} error={errors.verificationDigit} onChange={(event) => change({ ...personal, verificationDigit: event.target.value }, "verificationDigit")} />
        </div>
      </fieldset>
      <fieldset className="choice-field form-stack"><legend>Representante legal</legend>
        <IdentityFields value={personal.representative} prefix="representative" errors={errors} onChange={(representative, field) => change({ ...personal, representative }, field === "documentType" ? undefined : `representative.${field}`)} />
      </fieldset>
    </>}
    <fieldset className="choice-field form-stack"><legend>Contacto y ubicación</legend><div className="form-grid">
      <Field label="Correo electrónico" id="email" type="email" autoComplete="off" maxLength={254} required value={personal.email} error={errors.email} onChange={(event) => change({ ...personal, email: event.target.value }, "email")} />
      <Field label="Celular" id="phone" type="tel" autoComplete="off" maxLength={20} required hint="Entre 7 y 15 dígitos; puedes incluir el indicativo del país." value={personal.phone} error={errors.phone} onChange={(event) => change({ ...personal, phone: event.target.value }, "phone")} />
      <Field label="Departamento" id="department" autoComplete="off" maxLength={80} required value={personal.department} error={errors.department} onChange={(event) => change({ ...personal, department: event.target.value }, "department")} />
      <Field label="Municipio" id="municipality" autoComplete="off" maxLength={80} required value={personal.municipality} error={errors.municipality} onChange={(event) => change({ ...personal, municipality: event.target.value }, "municipality")} />
    </div></fieldset>
  </div>;
}
