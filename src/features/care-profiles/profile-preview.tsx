"use client";

import Link from "next/link";
import { useDemo } from "@/features/onboarding/demo-state";
import type { CareProfile, Modality } from "./model";
import { MissingProfile } from "./profile-editor";
import { PublicProfileView } from "./public-profile-view";
import { usePublicProfile } from "./use-public-profile";

export function ProfilePreview({ modality }: { modality: Modality }) {
  const { state } = useDemo();
  const profile = state.profiles[modality];
  if (!state.selected.includes(modality) || !profile) return <MissingProfile modality={modality} />;
  return <PreviewContent profile={profile} />;
}
function PreviewContent({ profile }: { profile: CareProfile }) {
  const { publicProfile, issues } = usePublicProfile(profile);
  return <div className="private-preview form-stack"><div className="preview-banner"><strong>Vista previa privada · Borrador</strong><p>Revisa cómo se presenta tu cuidado antes de publicar.</p><Link className="quiet-link" href={`/negocio/perfiles/${profile.modality}`}>Volver a configurar</Link></div>{issues.length > 0 && <p className="field-error">Revisa {issues.join(", ")}. Los datos de contacto, documentos y direcciones exactas no aparecen en esta vista.</p>}<PublicProfileView profile={publicProfile} /></div>;
}
