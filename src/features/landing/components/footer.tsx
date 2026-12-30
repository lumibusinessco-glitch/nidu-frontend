import { InfoDialog } from "@/components/ui/info-dialog";
import { landing } from "../content/landing";
import { Logo } from "./logo";

export function Footer({ homeHref }: { homeHref?: string }) {
  const content = landing.credits;

  return (
    <footer className="wrap site-footer">
      <Logo href={homeHref} />
      <p>{landing.footer.copyright}</p>
      <InfoDialog
        label={landing.footer.credits}
        title={content.title}
        description={content.description}
        closeLabel={landing.actions.close}
        backLabel={landing.actions.back}
        className="text-button"
      >
        <ul className="credit-links">
          {content.photos.map((photo) => (
            <li key={photo.url}>
              <a href={photo.url} target="_blank" rel="noopener noreferrer">
                {photo.label}
                <span className="sr-only"> (abre en una pestaña nueva)</span>
              </a>
            </li>
          ))}
        </ul>
        <a
          className="license-link"
          href={content.licenseUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {content.license}
          <span className="sr-only"> (abre en una pestaña nueva)</span>
        </a>
      </InfoDialog>
    </footer>
  );
}
