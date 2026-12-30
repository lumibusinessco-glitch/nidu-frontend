import type { Metadata } from "next";
import { ProfileEditor } from "@/features/care-profiles/profile-editor";

export const metadata: Metadata = { title: "Configurar · Cuidado a domicilio · Nidú", robots: { index: false, follow: false } };
export default function Page() { return <ProfileEditor modality="domicilio" />; }
