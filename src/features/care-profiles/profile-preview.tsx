"use client";

import Image from "next/image";
import Link from "next/link";
import { useDemo } from "@/features/onboarding/demo-state";
import { formatPrice } from "@/features/membership/model";
import { modalities, type Modality } from "./model";
import { MissingProfile } from "./profile-editor";

export function ProfilePreview({ modality }: { modality: Modality }) {
  const { state } = useDemo();
  const profile = state.profiles[modality];
  if (!state.selected.includes(modality) || !profile) return <MissingProfile modality={modality} />;
  const name = modalities.find((item) => item.id === modality)!.name;
  const services = profile.services.filter((service) => service.enabled);
  return <div className="private-preview form-stack">
    <div className="preview-banner"><strong>Vista previa privada · Borrador</strong><p>Revisa cómo se presenta tu cuidado antes de publicar.</p><Link className="quiet-link" href={`/negocio/perfiles/${modality}`}>Volver a configurar</Link></div>
    <article className="preview-profile">
      <header className="preview-heading"><p className="eyebrow">{name}</p><h1>{profile.publicName || "Nombre público pendiente"}</h1><p className="muted">{profile.city || "Ciudad pendiente"}</p><span className="status-pill">Sin publicar · Sin verificación</span></header>
      {profile.photos.length > 0 ? <div className="preview-gallery">{profile.photos.map((photo, index) => <Image key={photo.id} src={photo.url} alt={`Fotografía ${index + 1} de ${profile.publicName || name}`} width={640} height={420} unoptimized />)}</div> : <div className="preview-photo-empty">Todavía no hay fotografías de este perfil.</div>}
      <section className="preview-section"><h2>Así cuido</h2><p className="preserve-lines">{profile.description || "Presentación pendiente."}</p><dl className="preview-facts"><div><dt>Especies atendidas</dt><dd>{profile.species.join(", ") || "Por definir"}</dd></div><div><dt>Experiencia</dt><dd>{profile.experience || "Por completar"}</dd></div></dl></section>
      <section className="preview-section"><h2>Servicios y tarifas</h2>{services.length ? <ul className="preview-services">{services.map((service) => <li key={service.id}><span>{service.name || "Servicio por completar"}</span><strong>{Number.isSafeInteger(Number(service.price)) && Number(service.price) > 0 ? `${formatPrice(Number(service.price))} COP / ${service.unit}` : "Tarifa pendiente"}</strong></li>)}</ul> : <p>No hay servicios habilitados todavía.</p>}</section>
      <section className="preview-section"><h2>{modality === "domicilio" ? "Zonas y visitas" : "Un espacio para cuidar"}</h2><p className="preserve-lines">{(modality === "domicilio" ? profile.coverage : profile.facilities) || "Información pendiente."}</p>
        {modality === "domicilio" ? <p>Duración por visita: {Number.isSafeInteger(Number(profile.visitDuration)) && Number(profile.visitDuration) > 0 ? `${profile.visitDuration} minutos` : "por definir"}.</p> : <><p>Capacidad: {Number.isSafeInteger(Number(profile.capacity)) && Number(profile.capacity) > 0 ? `${profile.capacity} mascotas` : "por definir"}.</p><h3>Condiciones de atención</h3><p className="preserve-lines">{profile.conditions || "Por completar."}</p></>}
      </section>
      <section className="preview-section"><h2>Disponibilidad orientativa</h2><p>{profile.availability.days.length ? profile.availability.days.join(", ") : "Días por definir"}.</p><p>{profile.availability.start && profile.availability.end && profile.availability.start < profile.availability.end ? `${profile.availability.start} – ${profile.availability.end}` : "Horario por definir"} · Horario local de atención.</p>
        <p>Fechas bloqueadas: {profile.availability.blockedDates?.length ? profile.availability.blockedDates.map((date) => date.split("-").reverse().join("/")).join(", ") : "ninguna"}.</p>
      </section>
      <section className="preview-section"><h2>Calificaciones</h2><p>Aún no hay calificaciones para este perfil.</p></section>
    </article>
  </div>;
}
