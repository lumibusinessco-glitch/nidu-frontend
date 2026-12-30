"use client";

import { useState } from "react";
import { Field } from "@/components/ui/form-field";
import { useDemo } from "@/features/onboarding/demo-state";
import { weekdays, type CareProfile } from "./model";

export function AvailabilityEditor({ profile }: { profile: CareProfile }) {
  const { updateProfile } = useDemo();
  const [date, setDate] = useState("");
  const availability = profile.availability;
  const blocked = availability.blockedDates ?? [];
  function update(patch: Partial<CareProfile["availability"]>) {
    updateProfile(profile.modality, { availability: { ...availability, ...patch } });
  }
  return <div className="form-stack">
    <p className="muted">Elige los días y horarios de atención de este perfil y bloquea las fechas en las que no puedes cuidar.</p>
    <fieldset className="choice-field"><legend>Días de atención</legend><div className="choice-row">
      {weekdays.map((day) => <label className="check-pill" key={day}><input type="checkbox" checked={availability.days.includes(day)} onChange={(event) => update({ days: event.target.checked ? weekdays.filter((item) => item === day || availability.days.includes(item)) : availability.days.filter((item) => item !== day) })} />{day}</label>)}
    </div></fieldset>
    <div className="form-grid">
      <Field label="Hora de inicio" type="time" value={availability.start} onChange={(event) => update({ start: event.target.value })} />
      <Field label="Hora de fin" type="time" value={availability.end} onChange={(event) => update({ end: event.target.value })} />
    </div>
    {(!availability.start || !availability.end || availability.start >= availability.end) && <p className="field-error" role="alert">El horario debe tener una hora de fin posterior a la de inicio.</p>}
    <p className="small-note">Usa tu horario local. Puedes definir las tarifas nocturnas de alojamiento en Servicios y tarifas.</p>
    <div className="soft-card"><h3>Calendario · Fechas sin disponibilidad</h3>
      <Field label="Fecha para bloquear" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
      <button className="button button-outline" type="button" disabled={!date || blocked.includes(date)} onClick={() => { update({ blockedDates: [...blocked, date].sort() }); setDate(""); }}>Bloquear fecha</button>
      {blocked.length ? <ul className="blocked-dates">{blocked.map((day) => <li key={day}><time dateTime={day}>{day.split("-").reverse().join("/")}</time><button type="button" className="quiet-link" aria-label={`Quitar fecha bloqueada ${day}`} onClick={() => update({ blockedDates: blocked.filter((item) => item !== day) })}>Quitar</button></li>)}</ul> : <p className="small-note">Sin fechas bloqueadas. Los días no seleccionados tampoco tienen disponibilidad semanal.</p>}
    </div>
  </div>;
}
