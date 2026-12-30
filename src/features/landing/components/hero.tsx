import Image from "next/image";
import { landing } from "../content/landing";
import { AudienceAction } from "./audience-action";

export function Hero() {
  const content = landing.hero;

  return (
    <div className="wrap">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">{content.eyebrow}</p>
          <h1 id="hero-title">{content.title} <span>{content.accent}</span></h1>
          <p className="hero-description">{content.description}</p>
          <div className="hero-actions">
            <AudienceAction audience="owner" className="button button-lime" />
            <AudienceAction audience="provider" className="button button-outline" />
          </div>
          <p className="micro">{content.micro}</p>
        </div>
        <div className="hero-image">
          <Image
            src={content.image}
            alt={content.alt}
            fill
            preload
            sizes="(max-width: 767px) 92vw, 46vw"
          />
        </div>
      </section>
    </div>
  );
}
