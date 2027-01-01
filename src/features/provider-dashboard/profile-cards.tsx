"use client";

import Image from "next/image";
import Link from "next/link";
import { modalities, profileProgress, type Modality } from "@/features/care-profiles/model";
import { PublicationControls } from "@/features/care-profiles/publication-controls";
import { useSessionPublications } from "@/features/care-profiles/session-publications";
import { useDemo } from "@/features/onboarding/demo-state";

export function ProfileCards() {
  const { state } = useDemo();
  const session = useSessionPublications();
  return <div className="business-profile-grid">{state.selected.map((id) => {
    const modality = modalities.find((item) => item.id === id)!;
    const profile = state.profiles[id];
    if (!profile) return null;
    const progress = profileProgress(profile);
    return <article className="business-profile-card" key={id} data-profile={id}><div className={`profile-card-photo service-${modality.tone}`}><Image src={modality.image} alt={modality.alt} width={360} height={180} /><span className="status-pill">{session.profiles[id] ? "Borrador · Visible en esta sesión" : "Borrador · No publicado"}</span></div><div className="profile-card-content"><p className="eyebrow">{modality.name}</p><h2>{profile.publicName || "Tu perfil por crear"}</h2><p className="muted">{profile.city || "Ciudad pendiente"}</p><label className="progress-label" htmlFor={`progress-${id}`}><span>Configuración</span><strong>{progress}%</strong></label><progress id={`progress-${id}`} value={progress} max={100}>{progress}%</progress><p className="small-note">Publicación pendiente de requisitos, verificación y membresía activa.</p><div className="card-actions"><Link className="button" href={`/negocio/perfiles/${id}`}>Editar perfil<span className="sr-only"> {modality.name}</span></Link><Link className="quiet-link" href={`/negocio/perfiles/${id}/vista-previa`}>Vista previa<span className="sr-only"> {modality.name}</span></Link></div><PublicationControls profile={profile} /></div></article>;
  })}</div>;
}

export function AddProfiles() {
  const { state, selectModalities } = useDemo();
  const missing = modalities.filter((item) => !state.selected.includes(item.id));
  function add(id: Modality) { selectModalities([...state.selected, id]); }
  if (!missing.length) return <p className="small-note">Ya tienes las tres modalidades. Cada cuenta admite un único perfil de cada modalidad.</p>;
  return <section className="dashboard-section"><h2>{state.selected.length ? "Otra forma de cuidar" : "Elige tu primera modalidad"}</h2><p className="muted">Configura gratis. Máximo un perfil por modalidad, todos en esta misma cuenta.</p><div className="add-profile-grid">{missing.map((item) => <article className={`soft-card service-${item.tone}`} key={item.id}><h3>{item.name}</h3><p className="muted">{item.description}</p><button type="button" className="button button-outline" onClick={() => add(item.id)}>Añadir {item.shortName.toLowerCase()}</button></article>)}</div></section>;
}
