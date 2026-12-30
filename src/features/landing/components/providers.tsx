import Image from "next/image";
import { landing } from "../content/landing";

export function Providers() {
  const content = landing.providers;

  return (
    <section
      className="wrap providers-section"
      id="prestadores"
      aria-labelledby="providers-title"
      tabIndex={-1}
    >
      <div className="provider-image">
        <Image
          src={content.image}
          alt={content.alt}
          fill
          sizes="(max-width: 767px) 90vw, 44vw"
        />
      </div>
      <div className="provider-copy">
        <p className="eyebrow">{content.eyebrow}</p>
        <h2 id="providers-title">{content.title}</h2>
        <p>{content.description}</p>
        <ul className="benefits">
          {content.benefits.map((benefit) => <li key={benefit}>{benefit}</li>)}
        </ul>
        <p>{content.payment}</p>
        <a className="button" href="#planes">{content.action}</a>
      </div>
    </section>
  );
}
