"use client";
import { providerDisplayName } from "@/features/onboarding/personal-information";


import Link from "next/link";
import { modalities, profileRequirements } from "@/features/care-profiles/model";
import { useDemo } from "@/features/onboarding/demo-state";
import { MembershipCards } from "@/features/membership/membership-cards";
import { formatPrice, membershipPrice } from "@/features/membership/model";
import { AddProfiles, ProfileCards } from "./profile-cards";

export function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="dashboard-heading"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="muted">{description}</p></div>;
}
export function DashboardHome() {
  const { state } = useDemo();
  return <><PageHeading eyebrow="Tu negocio, a tu ritmo" title="Un buen lugar para empezar." description="Organiza cada forma de cuidar desde un único panel. Tus perfiles son independientes y todavía son privados." />
    <div className="dashboard-overview"><article className="soft-card"><h2>Mis perfiles</h2><p className="overview-value">{state.selected.length}<span> de 3 modalidades</span></p><p className="muted">Todos en borrador. Una sola cuenta comercial.</p><Link href="/negocio/perfiles" className="quiet-link">Gestionar perfiles</Link></article><article className="soft-card"><h2>Membresía sin activar</h2><p className="overview-value">{state.selected.length ? formatPrice(membershipPrice("basic", state.selected.length)) : "Por elegir"}{state.selected.length > 0 && <span> COP / mes</span>}</p><p className="muted">{state.selected.length ? `Básico para ${state.selected.length} ${state.selected.length === 1 ? "perfil" : "perfiles"}. Hoy pagas $0.` : "Elige tus perfiles para conocer tu plan."}</p><Link href="/negocio/membresia" className="quiet-link">Ver membresía</Link></article></div>
    {state.selected.length > 0 ? <><section className="dashboard-section"><div className="section-heading"><h2>Tus formas de cuidar</h2><Link href="/negocio/perfiles" className="quiet-link">Ver mis perfiles</Link></div><ProfileCards /></section><section className="dashboard-section soft-card"><h2>Tus próximos pasos</h2><ul className="pending-list">{state.selected.map((id) => { const profile = state.profiles[id]; const pending = profile ? profileRequirements(profile).filter((item) => !item.complete).length : 6; return <li key={id}><Link className="quiet-link" href={`/negocio/perfiles/${id}`}>{modalities.find((item) => item.id === id)?.name}: {pending} requisitos pendientes</Link></li>; })}</ul></section></> : <EmptyState title="Tu espacio está listo para explorar" description="Aún no has seleccionado modalidades. Elige las formas de cuidado que ofreces y empieza a configurar tus perfiles." action="Elegir mis perfiles" href="/negocio/perfiles" />}
  </>;
}
export function ProfilesPage() { return <><PageHeading eyebrow="Tus modalidades" title="Mis perfiles" description="Cada perfil tiene sus propios servicios, tarifas, agenda, fotos, reservas y calificaciones. Configúralos a tu ritmo." /><ProfileCards /><AddProfiles /></>; }
export function EmptyState({ title, description, action, href }: { title: string; description: string; action?: string; href?: string }) { return <div className="empty-state"><span className="empty-icon" aria-hidden="true">♡</span><h2>{title}</h2><p>{description}</p>{action && href && <Link href={href} className="button button-outline">{action}</Link>}</div>; }

const emptyContent = {
  reservas: { title: "Reservas", empty: "Aún no hay reservas", description: "Las solicitudes de cuidado de tus perfiles se reúnen aquí. Por ahora, puedes preparar tus servicios y horarios." },
  clientes: { title: "Clientes y mascotas", empty: "Aquí conocerás a quienes cuidas", description: "Aún no tienes clientes ni mascotas vinculados a tus perfiles." },
  calificaciones: { title: "Calificaciones", empty: "Cada historia de cuidado cuenta", description: "Aún no tienes calificaciones. Las opiniones de las familias se organizan por perfil." },
  estadisticas: { title: "Estadísticas", empty: "Tus datos comenzarán con tu actividad", description: "Aún no hay actividad para mostrar. Consulta aquí la evolución de cada perfil." },
} as const;
export function EmptyDashboardPage({ section }: { section: keyof typeof emptyContent }) {
  const content = emptyContent[section];
  return <><PageHeading eyebrow="Mi negocio" title={content.title} description="Información independiente por perfil, reunida en un solo lugar." /><div className="form-stack"><EmptyState title={content.empty} description={content.description} /></div></>;
}
export function AgendaPage() {
  const { state } = useDemo();
  return <><PageHeading eyebrow="El tiempo para cuidar" title="Agenda" description="Cada perfil tiene su propia disponibilidad. Puedes definirla desde su editor." />{state.selected.length > 0 ? <div className="soft-card"><h2>Una agenda por perfil</h2><p className="muted">Elige un perfil para ajustar sus días, horarios y fechas sin disponibilidad.</p><div className="profile-switcher">{state.selected.map((id) => <Link className="button button-outline" href={`/negocio/perfiles/${id}#disponibilidad`} key={id}>Agenda · {modalities.find((item) => item.id === id)?.shortName}</Link>)}</div></div> : <EmptyState title="Empieza por tus perfiles" description="Elige tus modalidades para organizar tus horarios de cuidado." action="Elegir mis perfiles" href="/negocio/perfiles" />}<EmptyState title="Sin reservas en tu agenda" description="Aquí podrás consultar los servicios confirmados. Mientras tanto, prepara los horarios de cada perfil." /></>;
}
export function MembershipPage() {
  const { state } = useDemo();
  return <><PageHeading eyebrow="Crece con Nidú" title="Membresía" description="Una membresía mensual para tu cuenta comercial. El precio depende de tus perfiles, nunca de las sedes." /><div className="form-stack">{state.selected.length ? <MembershipCards selected={state.selected} /> : <EmptyState title="Primero elige tus perfiles" description="La membresía se calcula para una, dos o tres modalidades. Configurarlas es gratis." action="Elegir modalidades" href="/negocio/perfiles" />}<div className="pay-today"><span>Valor a pagar hoy</span><strong>$0 COP</strong></div><div className="soft-card"><h2>Sin activar</h2><p>Configurar tus perfiles es gratis. Tu membresía está pendiente de activación.</p><p className="muted">Publicar requiere membresía activa, verificaciones aprobadas y todos los requisitos del perfil. No hay comisión por reservas.</p></div></div></>;
}
export function SettingsPage() {
  const { state, setState } = useDemo();
  return <><PageHeading eyebrow="Una identidad, una cuenta" title="Configuración" description="Consulta tus datos de contacto y el tipo de servicios que ofreces." /><div className="form-stack"><div className="soft-card"><h2>Tus datos</h2><dl className="account-details"><div><dt>{state.personal.businessType === "legal" ? "Razón social" : "Nombre"}</dt><dd>{providerDisplayName(state.personal) || "Sin completar"}</dd></div><div><dt>Correo</dt><dd className="break-anywhere">{state.personal.email || "Sin completar"}</dd></div><div><dt>Tipo de prestador</dt><dd>{state.personal.businessType === "legal" ? "Persona jurídica" : "Persona natural"}</dd></div><div><dt>Verificación</dt><dd>Pendiente</dd></div></dl><Link href="/registro/prestador" className="quiet-link" onClick={() => setState((current) => ({ ...current, step: 2 }))}>Revisar mis datos</Link></div></div></>;
}
