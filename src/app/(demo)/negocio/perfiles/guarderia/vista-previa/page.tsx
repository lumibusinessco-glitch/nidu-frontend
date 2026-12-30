import type { Metadata } from "next";
import { ProfilePreview } from "@/features/care-profiles/profile-preview";

export const metadata: Metadata = { title: "Vista previa privada · Guardería u hotel · Nidú", robots: { index: false, follow: false } };
export default function Page() { return <ProfilePreview modality="guarderia" />; }
