import { landing, type Audience } from "../content/landing";
import Link from "next/link";

type AudienceActionProps = {
  audience: Audience;
  label?: string;
  className?: string;
};

export function AudienceAction({ audience, label, className }: AudienceActionProps) {
  if (audience === "provider") return <Link href="/registro/prestador" className={className ?? "button"}>{label ?? landing.actions.provider}</Link>;
  return <a href="#servicios" className={className ?? "button"}>{label ?? landing.actions.owner}</a>;
}
