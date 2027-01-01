"use client";

import Link from "next/link";
import { useRef } from "react";
import { canPublish } from "@/features/membership/model";
import type { CareProfile } from "./model";
import { usePublicProfile } from "./use-public-profile";
import { useSessionPublications } from "./session-publications";

export function PublicationControls({ profile }: { profile: CareProfile }) {
  const { ready, issues, privateValues } = usePublicProfile(profile);
  const session = useSessionPublications();
  const visible = !!session.profiles[profile.modality];
  const showButton = useRef<HTMLButtonElement>(null);
  const publicLink = useRef<HTMLAnchorElement>(null);
  const descriptionId = `publication-${profile.modality}`;
  return <div className="publication-controls form-stack">
    <p className="small-note" id={descriptionId}>Membresía sin activar · Verificación pendiente. Publicar requiere ambos requisitos y un perfil completo.</p>
    <button type="button" className="button self-start" disabled={!canPublish(profile, "inactive", false)} aria-describedby={descriptionId}>Publicar perfil</button>
    {issues.length > 0 && <div className="field-error" role="status"><p>Protege tu privacidad: retira datos de contacto, documentos y direcciones exactas de estos campos:</p><ul>{issues.map((issue) => <li key={issue}>{issue}</li>)}</ul></div>}
    <div className="session-visibility"><h3>Visualización del perfil</h3><p className="small-note">Puedes mostrar tu perfil completo en esta sesión. Las reservas permanecen cerradas.</p>
      {visible ? <><p className="status-pill" role="status">Visible en esta sesión</p><div className="card-actions"><Link ref={publicLink} className="button button-outline" href={`/cuidadores/${profile.modality}`}>Ver perfil público</Link><button type="button" className="quiet-link" onClick={() => { session.hide(profile.modality); requestAnimationFrame(() => showButton.current?.focus()); }}>Despublicar de esta sesión</button></div></> : <><button type="button" className="button button-outline self-start" ref={showButton} disabled={!ready} onClick={() => { if (session.show(profile, privateValues)) requestAnimationFrame(() => publicLink.current?.focus()); }}>Mostrar en esta sesión</button>{!ready && <p className="small-note">Completa los requisitos del perfil y revisa su información para mostrarlo.</p>}</>}
    </div>
  </div>;
}
