import type { Metadata } from "next";
import { OnboardingWizard } from "@/features/onboarding/onboarding-wizard";

export const metadata: Metadata = { title: "Ofrece tus servicios · Nidú", robots: { index: false, follow: false } };
export default function ProviderRegistrationPage() { return <OnboardingWizard />; }
