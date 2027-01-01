import { DemoProvider } from "@/features/onboarding/demo-state";
import { SessionPublicationsProvider } from "@/features/care-profiles/session-publications";
import "./demo.css";
import "@/features/care-profiles/public-profile.css";

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return <SessionPublicationsProvider><DemoProvider>{children}</DemoProvider></SessionPublicationsProvider>;
}
