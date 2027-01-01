"use client";

import Image from "next/image";
import { useState } from "react";
import { formatPrice } from "@/features/membership/model";
import { modalities } from "./model";
import { PublicAvailability } from "./public-availability";
import { shareableProfileSummary, type PublicCareProfile } from "./public-profile-model";

export function PublicProfileView({ profile }: { profile: PublicCareProfile }) {
  const modality = modalities.find((item) => item.id === profile.modality)!;
  const [shareStatus, setShareStatus] = useState("");
  const [shareText, setShareText] = useState("");
  async function share() {
    const text = shareableProfileSummary(profile);
    setShareStatus("");
    try {
      if (navigator.share) { await navigator.share({ title: profile.publicName || modality.name, text }); }
      else if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); setShareStatus("Presentación copiada."); }
      else setShareText(text);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) { setShareText(text); setShareStatus("Puedes copiar la presentación aquí."); }
    }
  }
  return <article className="public-profile">
    <header className="public-profile-heading"><p className="eyebrow">{modality.name}</p><h1>{profile.publicName || "Un cuidado por conocer"}</h1><p className="muted">{[profile.city, profile.generalArea].filter(Boolean).join(" · ") || "Ubicación por definir"}</p></header>
    {profile.photos.length ? <div className={`public-gallery ${profile.photos.length === 1 ? "one-photo" : ""}`}>{profile.photos.map((photo, index) => <Image src={photo.url} alt={`${profile.publicName || modality.name}: fotografía ${index + 1}`} key={photo.url} width={960} height={640} unoptimized loading={index === 0 ? "eager" : "lazy"} />)}</div> : <div className="public-photo-empty"><span aria-hidden="true">♡</span><p>Las fotografías de este cuidado estarán aquí.</p></div>}
    <div className="public-content-grid"><div className="public-details">
      <section className="public-section"><p className="eyebrow">Un cuidado con su propia esencia</p><h2>Así cuido</h2><p className="preserve-lines">{profile.description || "La presentación de este servicio está por completar."}</p><dl className="public-facts"><div><dt>Experiencia</dt><dd>{profile.experience || "Por completar"}</dd></div><div><dt>Especies admitidas</dt><dd>{profile.species.join(", ") || "Por definir"}</dd></div>{profile.sizes.length > 0 && <div><dt>Tamaños admitidos</dt><dd>{profile.sizes.join(", ")}</dd></div>}</dl></section>
      <section className="public-section" id="servicios-publicos"><h2>Servicios y tarifas</h2>{profile.services.length ? <ul className="public-services">{profile.services.map((service, index) => <li key={index}><h3>{service.name}</h3><p><strong>{formatPrice(service.price)}</strong><span> COP / {service.unit}</span></p></li>)}</ul> : <p className="muted">Los servicios y sus tarifas están por definir.</p>}<p className="small-note">El pago del cuidado se acuerda directamente con el prestador. Nidú no recauda ese dinero ni cobra comisión por la reserva.</p></section>
      {profile.modality === "domicilio" ? <section className="public-section"><h2>Cuidado donde tu mascota se siente en casa</h2><p className="preserve-lines">{profile.coverage || "Las zonas de atención están por definir."}</p>{profile.visitDuration && <p>Visitas de {profile.visitDuration} minutos.</p>}</section> : <section className="public-section"><h2>{profile.modality === "hogar" ? "Un hogar para sentirse acompañado" : "Espacios para disfrutar y descansar"}</h2><p className="preserve-lines">{profile.facilities || "Los espacios de cuidado están por describir."}</p>{profile.capacity && <p>Capacidad de atención: {profile.capacity} mascotas.</p>}</section>}
      {profile.conditions && <section className="public-section"><h2>Condiciones del servicio</h2><p className="preserve-lines">{profile.conditions}</p></section>}
      <section className="public-section"><h2>Calendario de disponibilidad</h2><PublicAvailability availability={profile.availability} /></section>
      <section className="public-section"><h2>Calificaciones y opiniones</h2><div className="public-reviews-empty"><span aria-hidden="true">♡</span><div><h3>Cada experiencia cuenta</h3><p className="muted">Este perfil aún no tiene opiniones de familias.</p></div></div></section>
    </div><aside className="public-reservation" aria-label="Reserva y comparte"><p className="eyebrow">El próximo cuidado empieza aquí</p><h2>Un lugar para tu mascota</h2><p>Conoce los servicios y las condiciones antes de elegir.</p><button type="button" className="button" disabled aria-describedby="reservation-status">Solicitar reserva</button><p id="reservation-status" className="small-note">Este perfil aún no recibe solicitudes de reserva.</p><hr /><button type="button" className="button button-outline" onClick={share}>Compartir perfil</button><p className="small-note">Comparte la presentación, sin datos de contacto.</p><p role="status" className="small-note">{shareStatus}</p>{shareText && <label className="field"><span>Presentación para compartir</span><textarea readOnly value={shareText} rows={5} onFocus={(event) => event.target.select()} /></label>}</aside></div>
  </article>;
}
