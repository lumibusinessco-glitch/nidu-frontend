"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Field, TextArea } from "@/components/ui/form-field";
import { useDemo } from "@/features/onboarding/demo-state";
import { PublicationControls } from "./publication-controls";
import { EssentialFields } from "./essential-fields";
import { modalities, profileProgress, profileRequirements, type Modality, type CareProfile } from "./model";
import { PhotosEditor } from "./photos-editor";
import { ServicesEditor } from "./services-editor";
import { AvailabilityEditor } from "./availability-editor";

export function MissingProfile({ modality }: { modality: Modality }) {
  const { state, selectModalities } = useDemo();
  const name = modalities.find((item) => item.id === modality)!.name;
  return <div className="form-stack"><p className="eyebrow">{name}</p><h1>Este perfil aún no tiene un borrador.</h1>
    <p>Empieza a preparar tu presentación, servicios y tarifas, o elige otra modalidad desde Mis perfiles.</p>
    <button type="button" className="button self-start" onClick={() => selectModalities([...state.selected, modality])}>Crear borrador de {name.toLowerCase()}</button>
    <Link className="quiet-link" href="/negocio/perfiles">Volver a Mis perfiles</Link>
  </div>;
}

export function ProfileEditor({ modality }: { modality: Modality }) {
  const { state } = useDemo();
  const profile = state.profiles[modality];
  if (!state.selected.includes(modality) || !profile) return <MissingProfile modality={modality} />;
  return <EditorContent profile={profile} />;
}

function EditorContent({ profile }: { profile: CareProfile }) {
  const { updateProfile } = useDemo();
  const id = profile.modality;
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target?.classList.contains("editor-section")) target.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [id]);
  const modality = modalities.find((item) => item.id === id)!;
  const requirements = profileRequirements(profile);
  const progress = profileProgress(profile);
  const placeLabel = id === "domicilio" ? "Cobertura" : "Instalaciones";
  function update(patch: Partial<CareProfile>) { updateProfile(id, patch); }
  return <div className="profile-editor">
    <Link className="quiet-link" href="/negocio/perfiles">← Mis perfiles</Link>
    <div className="dashboard-heading"><p className="eyebrow">{modality.name} · Borrador</p><h1>Haz que tu cuidado se sienta.</h1><p className="muted">Cuenta cómo cuidas, define tus servicios y elige las fotos que mejor te representan.</p></div>
    <div className="editor-toolbar"><div><label htmlFor="editor-progress">Configuración: {progress}%</label><progress id="editor-progress" value={progress} max={100}>{progress}%</progress></div><Link className="button button-outline" href={`/negocio/perfiles/${id}/vista-previa`}>Vista previa privada</Link></div>
    <nav className="editor-navigation" aria-label="Secciones del perfil">
      {[["presentacion", "Presentación"], ["servicios", "Servicios y tarifas"], ["cobertura", placeLabel], ["disponibilidad", "Disponibilidad"], ["publicacion", "Publicación"]].map(([anchor, label]) => <a href={`#${anchor}`} key={anchor}>{label}</a>)}
    </nav>
    <section id="presentacion" tabIndex={-1} className="editor-section" aria-labelledby="presentation-title"><h2 id="presentation-title">Presentación</h2><EssentialFields profile={profile} onChange={update} includePublicDetails /><PhotosEditor profile={profile} /></section>
    <section id="servicios" tabIndex={-1} className="editor-section" aria-labelledby="services-title"><h2 id="services-title">Servicios y tarifas</h2><ServicesEditor profile={profile} /></section>
    <section id="cobertura" tabIndex={-1} className="editor-section" aria-labelledby="coverage-title"><h2 id="coverage-title">{placeLabel}</h2>
      {id === "domicilio" ? <div className="form-stack">
        <TextArea label="Zonas de desplazamiento" maxLength={2000} value={profile.coverage} onChange={(event) => update({ coverage: event.target.value })} placeholder="Barrios, zonas o municipios que puedes visitar" />
        <Field label="Duración de las visitas (minutos)" type="number" min={1} step={1} value={profile.visitDuration} onChange={(event) => update({ visitDuration: event.target.value })} />
        <TextArea label="Condiciones de atención" maxLength={2000} value={profile.conditions} onChange={(event) => update({ conditions: event.target.value })} placeholder="Preparación de la visita y cuidados que puedes ofrecer" />
      </div> : <div className="form-stack">
        <TextArea label={id === "hogar" ? "Características de vivienda y espacios" : "Descripción de instalaciones y espacios"} maxLength={3000} value={profile.facilities} onChange={(event) => update({ facilities: event.target.value })} placeholder="Describe las zonas de descanso, juego y cuidado" />
        <Field label="Capacidad de mascotas" type="number" min={1} step={1} value={profile.capacity} onChange={(event) => update({ capacity: event.target.value })} hint="Número máximo de mascotas atendidas al mismo tiempo." />
        <TextArea label="Condiciones de atención" maxLength={2000} value={profile.conditions} onChange={(event) => update({ conditions: event.target.value })} placeholder="Requisitos de ingreso, convivencia y cuidados que puedes ofrecer" />
      </div>}
    </section>
    <section id="disponibilidad" tabIndex={-1} className="editor-section" aria-labelledby="availability-title"><h2 id="availability-title">Disponibilidad</h2><AvailabilityEditor profile={profile} /></section>
    <section id="publicacion" tabIndex={-1} className="editor-section" aria-labelledby="publication-title"><h2 id="publication-title">Publicación</h2>
      <p>Revisa los detalles de tu perfil y los requisitos para publicarlo.</p>
      <label className="check-pill"><input type="checkbox" checked={profile.requirementsAccepted} onChange={(event) => update({ requirementsAccepted: event.target.checked })} />He revisado la información y los requisitos de este perfil.</label>
      <ul className="requirements-list">{requirements.map((requirement) => <li key={requirement.label}><span aria-hidden="true">{requirement.complete ? "✓" : "○"}</span><span>{requirement.label}<small>{requirement.complete ? "Completo en el borrador" : "Pendiente"}</small></span></li>)}</ul>
      <div className="soft-card" id="publication-blockers"><h3>Antes de publicar</h3><ul className="pending-list"><li>Membresía Básico: sin activar.</li><li>Identidad y correo: verificación pendiente.</li><li>Requisitos del perfil: {requirements.every((item) => item.complete) ? "completos en este borrador" : "pendientes"}.</li></ul><Link className="quiet-link" href="/negocio/membresia">Ver membresías</Link></div>
      <PublicationControls profile={profile} />
    </section>
  </div>;
}
