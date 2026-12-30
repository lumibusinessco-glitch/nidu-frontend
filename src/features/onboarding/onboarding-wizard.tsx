"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { Logo } from "@/features/landing/components/logo";
import { Footer } from "@/features/landing/components/footer";
import { modalities } from "@/features/care-profiles/model";
import { EssentialFields } from "@/features/care-profiles/essential-fields";
import { MembershipCards } from "@/features/membership/membership-cards";
import { formatPrice, membershipPrice } from "@/features/membership/model";
import { useDemo } from "./demo-state";
import { ReviewStep, ModalityStep } from "./steps";
import { PersonalStep } from "./personal-step";
import { validatePersonalInfo, type PersonalErrors, type PersonalField } from "./personal-information";

const steps = ["Modalidades", "Tus datos", "Revisión", "Tus perfiles", "Membresía", "Resumen"];
const titles = ["Tu vocación, tu forma de cuidar.", "Empecemos por conocerte.", "Revisemos tus datos.", "Dale identidad a cada perfil.", "Crece a tu ritmo.", "Tu próximo capítulo empieza aquí."];

export function OnboardingWizard() {
  const { state, setState, updateProfile } = useDemo();
  const [activeProfile, setActiveProfile] = useState(state.selected[0]);
  const [error, setError] = useState("");
  const [personalErrors, setPersonalErrors] = useState<PersonalErrors>({});
  const heading = useRef<HTMLHeadingElement>(null);
  const step = state.step;
  const selectedProfile = state.selected.includes(activeProfile) ? activeProfile : state.selected[0];
  const profile = selectedProfile ? state.profiles[selectedProfile] : undefined;
  function goTo(next: number) {
    setError("");
    setPersonalErrors({});
    setState((current) => ({ ...current, step: next, onboardingComplete: next === 6 || current.onboardingComplete }));
    requestAnimationFrame(() => { heading.current?.focus(); heading.current?.scrollIntoView({ block: "start" }); });
  }
  function next(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 1 && !state.selected.length) { setError("Selecciona al menos una modalidad para continuar."); return; }
    if (step === 2) {
      const errors = validatePersonalInfo(state.personal);
      setPersonalErrors(errors);
      const firstField = Object.keys(errors)[0];
      if (firstField) {
        setError("Revisa los campos señalados para continuar.");
        requestAnimationFrame(() => document.getElementById(firstField)?.focus());
        return;
      }
    }
    goTo(step + 1);
  }
  function clearPersonalError(field?: PersonalField) {
    setPersonalErrors((current) => {
      if (!field) return {};
      const next = { ...current };
      delete next[field];
      return next;
    });
  }
  return <div className="demo-page">
    <a className="skip-link" href="#registro">Saltar al registro</a>
    <header className="demo-header wrap"><Logo href="/" /><Link href="/" className="quiet-link">Volver al inicio</Link></header>
    <main className="onboarding-wrap" id="registro" tabIndex={-1}>
      <div className="wizard-layout">
        <aside className="wizard-aside"><p className="eyebrow">Para quienes cuidan</p><p className="wizard-motto">Un solo lugar.<br />Todas tus formas<br />de cuidar.</p><ol className="wizard-steps" aria-label="Progreso del registro">{steps.map((label, index) => <li key={label} aria-current={step === index + 1 ? "step" : undefined}><span>{index + 1}</span><span>{label}</span>{step > index + 1 && <span className="sr-only">Completado</span>}</li>)}</ol><p className="muted">Una identidad, una cuenta comercial y hasta tres perfiles independientes.</p></aside>
        <section className="wizard-card" aria-labelledby="wizard-title"><p className="eyebrow">Paso {step} de 6 · {steps[step - 1]}</p><h1 id="wizard-title" ref={heading} tabIndex={-1}>{titles[step - 1]}</h1>
          <form onSubmit={next} noValidate={step === 2} autoComplete="off" onChange={() => setError("")} className="form-stack">
            {step === 1 && <ModalityStep />}
            {step === 2 && <PersonalStep errors={personalErrors} onEdit={clearPersonalError} />}
            {step === 3 && <ReviewStep />}
            {step === 4 && <>
              <p className="muted">Cada modalidad tiene un perfil propio. Puedes empezar ahora o completar todos los datos más adelante desde tu panel.</p>
              <div className="profile-switcher" aria-label="Elegir perfil para configurar">{state.selected.map((id) => <button type="button" key={id} aria-pressed={selectedProfile === id} onClick={() => setActiveProfile(id)}>{modalities.find((item) => item.id === id)?.name}</button>)}</div>
              {profile && <EssentialFields profile={profile} onChange={(update) => updateProfile(selectedProfile, update)} />}
              <p className="small-note">La edición es independiente; los datos de un perfil no reemplazan los de otro.</p><button type="button" className="quiet-link self-start" onClick={() => goTo(5)}>Completar perfiles después</button>
            </>}
            {step === 5 && <>
              <p className="muted">Una membresía para tu cuenta, calculada por perfiles. El primer perfil tiene la tarifa base y cada perfil adicional suma el valor indicado.</p><MembershipCards selected={state.selected} /><div className="pay-today"><span>Valor a pagar hoy</span><strong>$0 COP</strong></div><p className="muted">Configurar tus perfiles es gratis. Para publicar, necesitarás una membresía activa, las verificaciones aprobadas y los datos del perfil completos.</p>
            </>}
            {step === 6 && <>
              <p className="muted">Sigue dando forma a tus servicios desde tu panel. Tus perfiles están en borrador.</p><div className="welcome-icon" aria-hidden="true">♡</div><h2>Tus perfiles, en un solo panel</h2>
              <ul className="summary-profiles">{state.selected.map((id) => <li key={id}><div><strong>{state.profiles[id]?.publicName || modalities.find((item) => item.id === id)?.name}</strong><p>{modalities.find((item) => item.id === id)?.name}</p></div><span className="status-pill">Borrador</span></li>)}</ul>
              <div className="soft-card"><h3>Membresía Básico · Sin activar</h3><p>{formatPrice(membershipPrice("basic", state.selected.length))} COP / mes para {state.selected.length} perfiles al activar. Hoy: $0.</p></div><Link href="/negocio" className="button">Ir a mi panel</Link>
            </>}
            {error && <p role="alert" className="field-error">{error}</p>}
            <div className="wizard-actions">{step > 1 && <button type="button" className="button button-outline" onClick={() => goTo(step - 1)}>Anterior</button>}{step < 6 && <button type="submit" className="button">{step === 5 ? "Ver resumen" : "Continuar"}<span aria-hidden="true"> →</span></button>}</div>
          </form>
        </section>
      </div>
    </main><Footer homeHref="/" />
  </div>;
}
