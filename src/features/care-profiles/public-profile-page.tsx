"use client";

import Link from "next/link";
import type { Modality } from "./model";
import { PublicProfileView } from "./public-profile-view";
import { useSessionPublications } from "./session-publications";

export function PublicProfilePage({ modality }: { modality: Modality }) {
  const { profiles } = useSessionPublications();
  const profile = profiles[modality];
  if (!profile) return <section className="public-unavailable"><p className="eyebrow">Un lugar para cuidar</p><h1>Este perfil no está disponible.</h1><p className="muted">Descubre las formas de cuidado que puedes encontrar en Nidú.</p><Link className="button" href="/#servicios">Conocer Nidú</Link></section>;
  return <><div className="public-session-heading"><span className="status-pill">Visible en esta sesión</span><Link className="quiet-link" href="/negocio/perfiles">Mis perfiles</Link></div><PublicProfileView profile={profile} /></>;
}
