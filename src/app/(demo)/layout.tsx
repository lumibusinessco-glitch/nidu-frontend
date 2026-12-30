import { DemoProvider } from "@/features/onboarding/demo-state";
import "./demo.css";

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return <DemoProvider>{children}</DemoProvider>;
}
