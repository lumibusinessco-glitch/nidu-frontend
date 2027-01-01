import type { Metadata } from "next";
import { PublicProfilePage } from "@/features/care-profiles/public-profile-page";

export const metadata: Metadata = { title: "Guardería u hotel · Nidú", description: "Conoce su cuidado, servicios y disponibilidad en Nidú.", robots: { index: false, follow: false } };
export default function Page() { return <PublicProfilePage modality="guarderia" />; }
