import { formatPrice, landing, plans } from "../content/landing";
import { membershipPrice } from "@/features/membership/model";
import Link from "next/link";

export function Pricing() {
  const content = landing.pricing;

  return (
    <section
      className="wrap pricing-section"
      id="planes"
      aria-labelledby="pricing-title"
      tabIndex={-1}
    >
      <div className="pricing-heading">
        <p className="eyebrow">{content.eyebrow}</p>
        <h2 id="pricing-title">{content.title}</h2>
        <p>{content.description}</p>
      </div>
      <div className="pricing-grid">
        {plans.map((plan) => (
          <article
            key={plan.id}
            className={`plan plan-${plan.id}`}
            aria-labelledby={`${plan.id}-title`}
          >
            <div className="plan-head">
              <span className="plan-tag">{plan.tag}</span>
              <h3 id={`${plan.id}-title`}>{plan.name}</h3>
              <p>{plan.description}</p>
              <p className="price">
                <span>Desde</span>
                <strong>{formatPrice(plan.monthlyPriceCop)}</strong>
                <span>{content.period}</span>
              </p>
              <p className="small-note">1 perfil incluido · 2 perfiles: {formatPrice(membershipPrice(plan.id, 2))} · 3 perfiles: {formatPrice(membershipPrice(plan.id, 3))} COP / mes. Máximo uno por modalidad, en una sola cuenta.</p>
              <p className="plan-highlight">{plan.highlight}</p>
            </div>
            <div className="plan-body">
              <h4>{plan.featuresTitle}</h4>
              <ul>
                {plan.features.map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
            </div>
            {plan.id === "basic" ? (
              <Link href="/registro/prestador" className="button">{plan.action}</Link>
            ) : (
              <div className="future-plan">{plan.action}</div>
            )}
            <p className="plan-footnote">{plan.footnote}</p>
          </article>
        ))}
      </div>
      <div className="pricing-notes">
        {content.notes.map((note) => (
          <div key={note.title}>
            <h3>{note.title}</h3>
            <p>{note.description}</p>
          </div>
        ))}
      </div>
      <p className="pricing-disclaimer">{content.disclaimer}</p>
    </section>
  );
}
