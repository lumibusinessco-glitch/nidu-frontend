import { modalities, type Modality } from "@/features/care-profiles/model";
import { formatPrice, membershipBreakdown, membershipPlans, membershipPrice, type PlanId } from "./model";

export function MembershipCards({ selected }: { selected: Modality[] }) {
  return <div className="membership-grid">{(Object.keys(membershipPlans) as PlanId[]).map((id) => {
    const plan = membershipPlans[id];
    const breakdown = membershipBreakdown(id, selected.length);
    return <article key={id} className={`plan plan-${id}`} data-plan={id}>
      <div className="plan-head"><span className="plan-tag">{plan.available ? "Tu plan al publicar" : "Próximamente"}</span><h2>{plan.name}</h2><p className="price"><strong data-testid={`${id}-price`}>{formatPrice(membershipPrice(id, selected.length))}</strong><span>COP / mes</span></p><p>{selected.length} {selected.length === 1 ? "perfil independiente" : "perfiles independientes"}</p></div>
      <ul className="price-breakdown">{selected.map((modality, index) => <li key={modality}><span>{modalities.find((item) => item.id === modality)?.name}{index > 0 && <small>Perfil adicional</small>}</span><strong>{formatPrice(breakdown[index])}</strong></li>)}</ul>
      <p className="muted">Una sola cuenta comercial. Sin cobro por sede ni comisión por reservas.</p>
      {id === "premium" && <button type="button" className="button button-outline" disabled>Premium · Próximamente</button>}
      {id === "basic" && <p className="status-pill">Membresía sin activar</p>}
    </article>;
  })}</div>;
}
