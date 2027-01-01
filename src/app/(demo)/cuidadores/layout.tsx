import Link from "next/link";
import { Logo } from "@/features/landing/components/logo";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <div className="public-site"><a href="#public-content" className="skip-link">Saltar al perfil</a><header className="public-site-header"><Logo href="/" /><nav aria-label="Navegación de Nidú"><Link className="quiet-link" href="/#servicios">Conocer Nidú</Link></nav></header><main id="public-content" tabIndex={-1} className="public-site-main">{children}</main><footer className="public-site-footer"><p>Hecho para cuidar, con amor.</p><Logo href="/" /></footer></div>;
}
