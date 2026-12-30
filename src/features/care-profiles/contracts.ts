import type { ProviderType } from "@/features/onboarding/personal-information";
import type { CareProfile, Modality } from "./model";
import type { MembershipSummary, PublicationEligibility } from "@/features/membership/model";

// Integration boundaries only: no implementation or simulated backend.
export interface CommercialAccount {
  id: string;
  ownerIdentityId: string;
  businessType: ProviderType;
  modalities: Modality[];
  membership: MembershipSummary;
  eligibility: PublicationEligibility;
}
export type StoredProfile = Omit<CareProfile, "photos"> & { photoIds: string[] };
export interface CareProfilesGateway {
  read(accountId: string): Promise<StoredProfile[]>;
  saveDraft(accountId: string, profile: StoredProfile): Promise<StoredProfile>;
}
export interface SharedCaregiverSchedule {
  caregiverIdentityId: string;
  profileModalities: Modality[];
  timeZone: string;
  // A future booking system must check this shared resource before confirmation.
}
