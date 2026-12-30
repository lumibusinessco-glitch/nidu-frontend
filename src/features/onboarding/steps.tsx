import Image from "next/image";
import { modalities } from "@/features/care-profiles/model";
import { formatPrice, membershipPrice } from "@/features/membership/model";
import { useDemo } from "./demo-state";
import { documentTypes, maskIdentification, providerDisplayName } from "./personal-information";

export function ModalityStep() {
  const { state, selectModalities } = useDemo();
  return <><p className="muted">Selecciona las modalidades que ofreces. Cada una tendrá su presentación, servicios, tarifas, fotografías, agenda y calificaciones.</p>
    <div className="modality-grid">{modalities.map((item) => <label className={`modality-option service-${item.tone} ${state.selected.includes(item.id) ? "is-selected" : ""}`} key={item.id}><Image src={item.image} alt={item.alt} width={360} height={220} className="modality-photo" /><span className="modality-copy"><span className="modality-title"><input type="checkbox" name="modalities" value={item.id} checked={state.selected.includes(item.id)} onChange={(event) => selectModalities(event.target.checked ? [...state.selected, item.id] : state.selected.filter((id) => id !== item.id))} /><strong>{item.name}</strong></span><span>{item.description}</span></span></label>)}</div>
    <div className="selection-summary" aria-live="polite"><div><strong>{state.selected.length} {state.selected.length === 1 ? "perfil seleccionado" : "perfiles seleccionados"}</strong><p>Máximo uno por modalidad. Sin duplicados ni cobro por sede.</p></div><div><strong data-testid="selection-price">{formatPrice(membershipPrice("basic", state.selected.length))}</strong><span> Básico / mes al activar</span></div></div><p className="muted">Registrarte y configurar tus perfiles es gratis. Hoy pagas $0.</p></>;
}

export function ReviewStep() {
  const { state } = useDemo();
  const personal = state.personal;
  const identity = personal.businessType === "natural" ? personal.identity : personal.representative;
  return <><p className="muted">Revisa tus datos antes de dar forma a tus perfiles. Si necesitas corregir algo, vuelve al paso anterior.</p>
    <div className="soft-card"><h2>Tus datos</h2><dl className="account-details">
      <div><dt>Tipo de prestador</dt><dd>{personal.businessType === "legal" ? "Persona jurídica" : "Persona natural"}</dd></div>
      <div><dt>{personal.businessType === "legal" ? "Razón social" : "Nombre"}</dt><dd>{providerDisplayName(personal)}</dd></div>
      {personal.businessType === "legal" && <><div><dt>NIT</dt><dd>{maskIdentification(personal.nit)} – {personal.verificationDigit}</dd></div><div><dt>Representante legal</dt><dd>{identity.firstName} {identity.lastName}</dd></div></>}
      <div><dt>{personal.businessType === "legal" ? "Documento del representante" : "Documento de identificación"}</dt><dd>{documentTypes.find((type) => type.value === identity.documentType)?.label} · {maskIdentification(identity.documentNumber)}</dd></div>
      <div><dt>Correo electrónico</dt><dd className="break-anywhere">{personal.email}</dd></div>
      <div><dt>Celular</dt><dd>{personal.phone}</dd></div>
      <div><dt>Departamento</dt><dd>{personal.department}</dd></div>
      <div><dt>Municipio</dt><dd>{personal.municipality}</dd></div>
    </dl></div></>;
}
