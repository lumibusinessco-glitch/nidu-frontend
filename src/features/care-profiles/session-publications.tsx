"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import type { CareProfile, Modality } from "./model";
import { canShowInSession, toPublicProfile, type PublicCareProfile } from "./public-profile-model";

type SessionPublications = {
  profiles: Partial<Record<Modality, PublicCareProfile>>;
  show: (profile: CareProfile, privateValues: readonly string[]) => boolean;
  hide: (modality: Modality) => void;
};
const Context = createContext<SessionPublications | null>(null);
// TODO backend: remove this session-only adapter. Never changes publication, membership or verification status.
export function SessionPublicationsProvider({ children }: { children: ReactNode }) {
  const [profiles, setProfiles] = useState<SessionPublications["profiles"]>({});
  const hide = useCallback((modality: Modality) => setProfiles((current) => {
    if (!current[modality]) return current;
    const next = { ...current }; delete next[modality]; return next;
  }), []);
  function show(profile: CareProfile, privateValues: readonly string[]) {
    if (!canShowInSession(profile, privateValues)) return false;
    const snapshot = toPublicProfile(profile, privateValues);
    setProfiles((current) => ({ ...current, [profile.modality]: snapshot }));
    return true;
  }
  return <Context.Provider value={{ profiles, show, hide }}>{children}</Context.Provider>;
}
export function useSessionPublications() {
  const context = useContext(Context);
  if (!context) throw new Error("SessionPublicationsProvider is required.");
  return context;
}
