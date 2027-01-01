import type { Metadata } from "next";
import { PublicProfilePage } from "@/features/care-profiles/public-profile-page";

export const metadata: Metadata = { title: "Cuidado a domicilio · Nidú", description: "Conoce su cuidado, servicios y disponibilidad en Nidú.", robots: { index: false, follow: false } };
export default function Page() { return <PublicProfilePage modality="domicilio" />; }
