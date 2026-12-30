import { landing } from "../content/landing";
import { AudienceAction } from "./audience-action";

export function Closing() {
  return (
    <div className="wrap">
      <section className="closing-section" aria-labelledby="closing-title">
        <h2 id="closing-title">{landing.closing.title}</h2>
        <p>{landing.closing.description}</p>
        <div className="closing-actions">
          <AudienceAction audience="owner" />
          <AudienceAction audience="provider" className="button button-outline" />
        </div>
      </section>
    </div>
  );
}
