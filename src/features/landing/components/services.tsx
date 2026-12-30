import Image from "next/image";
import { landing, services } from "../content/landing";

export function Services() {
  return (
    <section
      className="wrap services-section"
      id="servicios"
      aria-labelledby="services-title"
      tabIndex={-1}
    >
      <div className="section-intro">
        <h2 id="services-title">{landing.services.title}</h2>
        <p>{landing.services.description}</p>
      </div>
      <div className="services-grid">
        {services.map((service) => (
          <article key={service.id} className={`service-card service-${service.tone}`}>
            <div className="service-image">
              <Image
                src={service.image}
                alt={service.alt}
                fill
                sizes="(max-width: 767px) 90vw, 30vw"
              />
            </div>
            <div className="service-content">
              <h3>{service.name}</h3>
              <p>{service.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
