import type { Metadata } from "next";
import { ProfilePreview } from "@/features/care-profiles/profile-preview";

export const metadata: Metadata = { title: "Vista previa privada · Cuidado a domicilio · Nidú", robots: { index: false, follow: false } };
export default function Page() { return <ProfilePreview modality="domicilio" />; }
