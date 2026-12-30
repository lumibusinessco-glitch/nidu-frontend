import { landing } from "../content/landing";

function StepIcon({ kind }: { kind: "search" | "calendar" | "heart" }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {kind === "search" && (
        <>
          <circle cx="10.5" cy="10.5" r="6.7" />
          <path d="m16 16 5 5" />
        </>
      )}
      {kind === "calendar" && (
        <>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5" />
        </>
      )}
      {kind === "heart" && (
        <path d="M12 21S3 15 3 9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 12-9 12Z" />
      )}
    </svg>
  );
}

export function HowItWorks() {
  const content = landing.how;

  return (
    <section
      className="how-section"
      id="como"
      aria-labelledby="how-title"
      tabIndex={-1}
    >
      <div className="wrap how-grid">
        <div>
          <p className="eyebrow">{content.eyebrow}</p>
          <h2 id="how-title">{content.title}</h2>
          <p className="section-note">{content.note}</p>
        </div>
        <ol className="steps">
          {content.steps.map((step) => (
            <li className="step" key={step.icon}>
              <StepIcon kind={step.icon} />
              <div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
