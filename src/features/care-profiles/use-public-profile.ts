"use client";

import { useDemo } from "@/features/onboarding/demo-state";
import { canShowInSession, publicContentIssues, toPublicProfile } from "./public-profile-model";
import type { CareProfile } from "./model";

// Boundary adapter: private values are used only to reject disclosure, never placed in a public DTO.
export function usePublicProfile(profile: CareProfile) {
  const { state } = useDemo();
  const personal = state.personal;
  const privateValues = [personal.email, personal.phone, ...(personal.businessType === "natural" ? [personal.identity.documentNumber] : [personal.nit, personal.representative.documentNumber])];
  return { publicProfile: toPublicProfile(profile, privateValues), issues: publicContentIssues(profile, privateValues), ready: canShowInSession(profile, privateValues), privateValues };
}
