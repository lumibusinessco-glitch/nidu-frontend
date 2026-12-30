"use client";

import { Field } from "@/components/ui/form-field";
import { useDemo } from "@/features/onboarding/demo-state";
import type { CareProfile, Service } from "./model";

export function ServicesEditor({ profile }: { profile: CareProfile }) {
  const { updateProfile } = useDemo();
  function update(id: string, patch: Partial<Service>) {
    updateProfile(profile.modality, { services: profile.services.map((service) => service.id === id ? { ...service, ...patch } : service) });
  }
  return <div className="form-stack">
    <p className="muted">{profile.modality === "domicilio" ? "Define tus servicios y tarifas por visita." : profile.modality === "hogar" ? "Añade por separado tus servicios diurnos y nocturnos, con sus tarifas." : "Describe tus servicios de guardería, hotel y cuidados especializados con sus propias tarifas."} Tú recibes el pago del cuidado directamente, sin comisión de Nidú.</p>
    {profile.services.length === 0 && <p className="soft-card">Todavía no has añadido servicios. Empieza con el cuidado que ofreces.</p>}
    {profile.services.map((service, index) => <fieldset className="service-editor-card" key={service.id}>
      <legend>Servicio {index + 1}</legend>
      <div className="form-grid">
        <Field label={`Nombre del servicio ${index + 1}`} maxLength={100} value={service.name} onChange={(event) => update(service.id, { name: event.target.value })} />
        <Field label={`Tarifa COP ${index + 1}`} type="number" min={1} step={1} value={service.price} onChange={(event) => update(service.id, { price: event.target.value })} hint="Pesos enteros, mayores que cero." />
        <label className="field"><span>Unidad de cobro {index + 1}</span><select value={service.unit} onChange={(event) => update(service.id, { unit: event.target.value as Service["unit"] })}>{["visita", "día", "noche", "hora"].map((unit) => <option key={unit} value={unit}>Por {unit}</option>)}</select></label>
        <label className="check-pill"><input type="checkbox" checked={service.enabled} onChange={(event) => update(service.id, { enabled: event.target.checked })} />Servicio {index + 1} habilitado</label>
      </div>
      {service.enabled && (!service.name.trim() || !Number.isSafeInteger(Number(service.price)) || Number(service.price) <= 0) && <p className="small-note">Para publicar, completa el nombre y una tarifa válida o deshabilita este servicio.</p>}
      <button type="button" className="quiet-link" aria-label={`Eliminar servicio ${index + 1}`} onClick={() => updateProfile(profile.modality, { services: profile.services.filter((item) => item.id !== service.id) })}>Eliminar servicio</button>
    </fieldset>)}
    <button type="button" className="button button-outline self-start" onClick={() => updateProfile(profile.modality, { services: [...profile.services, { id: crypto.randomUUID(), name: "", price: "", enabled: true, unit: profile.modality === "domicilio" ? "visita" : "día" }] })}>Añadir servicio</button>
  </div>;
}
