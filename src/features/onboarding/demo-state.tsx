"use client";

import { createContext, useContext, useEffect, useRef, useState, type Dispatch, type SetStateAction, type ReactNode } from "react";
import { createProfile, uniqueModalities, type CareProfile, type LocalPhoto, type Modality } from "@/features/care-profiles/model";
import { useSessionPublications } from "@/features/care-profiles/session-publications";

import { createPersonalInfo, type PersonalInfo } from "./personal-information";
export type DemoState = { selected: Modality[]; profiles: Partial<Record<Modality, CareProfile>>; personal: PersonalInfo; step: number; onboardingComplete: boolean };
const initialState: DemoState = { selected: [], profiles: {}, personal: createPersonalInfo(), step: 1, onboardingComplete: false };
type DemoContextValue = { state: DemoState; setState: Dispatch<SetStateAction<DemoState>>; selectModalities: (ids: Modality[]) => void; updateProfile: (id: Modality, update: Partial<CareProfile>) => void; createLocalPhoto: (file: File) => LocalPhoto; releaseLocalPhoto: (url: string) => void };
const DemoContext = createContext<DemoContextValue | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const { hide } = useSessionPublications();
  const [state, setState] = useState<DemoState>(initialState);
  const photoUrls = useRef(new Set<string>());
  useEffect(() => {
    const urls = photoUrls.current;
    return () => { urls.forEach((url) => URL.revokeObjectURL(url)); urls.clear(); };
  }, []);
  function createLocalPhoto(file: File): LocalPhoto {
    const url = URL.createObjectURL(file);
    photoUrls.current.add(url);
    return { id: crypto.randomUUID(), name: file.name, url };
  }
  function releaseLocalPhoto(url: string) {
    URL.revokeObjectURL(url);
    photoUrls.current.delete(url);
  }
  function selectModalities(ids: Modality[]) {
    state.selected.filter((id) => !ids.includes(id)).forEach(hide);
    setState((current) => {
      const selected = uniqueModalities(ids);
      const profiles = { ...current.profiles };
      selected.forEach((id) => { profiles[id] ??= createProfile(id); });
      return { ...current, selected, profiles };
    });
  }
  function updateProfile(id: Modality, update: Partial<CareProfile>) {
    hide(id);
    setState((current) => ({ ...current, profiles: { ...current.profiles, [id]: { ...(current.profiles[id] ?? createProfile(id)), ...update, modality: id, status: "draft" } } }));
  }
  return <DemoContext.Provider value={{ state, setState, selectModalities, updateProfile, createLocalPhoto, releaseLocalPhoto }}>{children}</DemoContext.Provider>;
}
export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("La demostración requiere DemoProvider.");
  return context;
}
