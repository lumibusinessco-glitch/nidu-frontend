"use client";

import Image from "next/image";
import { useState, type ChangeEvent } from "react";
import { Field } from "@/components/ui/form-field";
import { useDemo } from "@/features/onboarding/demo-state";
import type { CareProfile } from "./model";

export function PhotosEditor({ profile }: { profile: CareProfile }) {
  const { updateProfile, createLocalPhoto, releaseLocalPhoto } = useDemo();
  const [error, setError] = useState("");
  function choose(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;
    if (profile.photos.length + files.length > 10) { setError("Puedes previsualizar hasta 10 fotografías por perfil."); return; }
    if (files.some((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024)) {
      setError("Elige imágenes JPG, PNG o WebP de máximo 5 MB cada una."); return;
    }
    setError("");
    updateProfile(profile.modality, { photos: [...profile.photos, ...files.map(createLocalPhoto)] });
  }
  return <div className="form-stack">
    <Field label="Fotografías del perfil" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={choose} hint="Hasta 10 imágenes en JPG, PNG o WebP. Máximo 5 MB por imagen." />
    {error && <p role="alert" className="field-error">{error}</p>}
    {profile.photos.length ? <ul className="local-photo-grid">{profile.photos.map((photo, index) => <li key={photo.id}>
      <Image src={photo.url} alt={`Fotografía ${index + 1} de ${profile.publicName || "tu perfil"}`} width={320} height={220} unoptimized />
      <p className="small-note break-anywhere">{photo.name}</p>
      <button type="button" className="quiet-link" aria-label={`Eliminar fotografía ${index + 1}`} onClick={() => {
        updateProfile(profile.modality, { photos: profile.photos.filter((item) => item.id !== photo.id) });
        releaseLocalPhoto(photo.url); setError("");
      }}>Eliminar fotografía</button>
    </li>)}</ul> : <p className="small-note">Aún no has elegido fotografías para este perfil.</p>}
  </div>;
}
