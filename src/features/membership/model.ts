import { profileRequirements, type CareProfile } from "@/features/care-profiles/model";

export const membershipPlans = {
  basic: { name: "Básico", prices: [49000, 69000, 89000], available: true },
  premium: { name: "Premium", prices: [99000, 129000, 159000], available: false },
} as const;
export type PlanId = keyof typeof membershipPlans;
export type MembershipStatus = "inactive" | "active";
export function membershipPrice(plan: PlanId, count: number): number {
  if (!Number.isInteger(count) || count < 0 || count > 3) throw new RangeError("La cuenta permite entre cero y tres perfiles.");
  return count === 0 ? 0 : membershipPlans[plan].prices[count - 1];
}
export function membershipBreakdown(plan: PlanId, count: number): number[] {
  membershipPrice(plan, count);
  return Array.from({ length: count }, (_, index) => membershipPrice(plan, index + 1) - membershipPrice(plan, index));
}
export function canPublish(profile: CareProfile, membership: MembershipStatus, verified: boolean): boolean {
  return membership === "active" && verified && profileRequirements(profile).every((item) => item.complete);
}
export const formatPrice = (price: number) => new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(price);

// Future integrations must supply actual verification and membership status.
// These contracts have no HTTP, authentication or payment implementation.
export interface PublicationEligibility { membership: MembershipStatus; identityVerified: boolean; emailVerified: boolean }
export interface MembershipSummary { plan: PlanId; status: MembershipStatus; profileCount: number }
