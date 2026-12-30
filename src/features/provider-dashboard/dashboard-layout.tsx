"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import { Logo } from "@/features/landing/components/logo";
import { Footer } from "@/features/landing/components/footer";
import { dashboardNavigation } from "./navigation";

export function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  function closeMenu() { setMenuOpen(false); toggle.current?.focus(); }
  return <div className="admin-shell" onKeyDown={(event) => { if (event.key === "Escape" && menuOpen) closeMenu(); }}>
    <a href="#panel-content" className="skip-link">Saltar al panel</a>
    <header className="admin-mobile-header"><Logo href="/" /><button className="menu-toggle" type="button" aria-controls="business-navigation" aria-expanded={menuOpen} ref={toggle} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? "Cerrar menú" : "Menú del panel"}</button></header>
    <aside className={`admin-sidebar ${menuOpen ? "menu-is-open" : ""}`}><div className="admin-brand"><Logo href="/" /><span className="status-pill">Mi negocio</span></div>
      <nav id="business-navigation" aria-label="Administración de negocio">{dashboardNavigation.map((item) => { const current = item.href === "/negocio" ? pathname === item.href : pathname.startsWith(item.href); return <Link key={item.href} href={item.href} aria-current={current ? "page" : undefined} onClick={() => setMenuOpen(false)}><span aria-hidden="true">{item.icon}</span>{item.label}</Link>; })}</nav>
      <div className="sidebar-bottom"><p>Tu vocación merece<br />un lugar para crecer.</p><Link href="/" className="quiet-link">Volver a Nidú</Link></div>
    </aside>
    <div className="admin-body"><div className="admin-topbar"><span>Tu espacio de cuidado</span></div><main id="panel-content" tabIndex={-1} className="admin-content">{children}</main><p className="admin-footer">Hecho para cuidar, con amor. · Nidú</p><Footer homeHref="/" /></div>
  </div>;
}
