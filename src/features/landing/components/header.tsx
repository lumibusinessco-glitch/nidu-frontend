import { navigation } from "../content/landing";
import { AudienceAction } from "./audience-action";
import { Logo } from "./logo";
import { MobileNavigation } from "./mobile-navigation";

export function Header() {
  return (
    <header className="site-header wrap" id="inicio">
      <Logo />
      <nav className="desktop-navigation" aria-label="Navegación principal">
        {navigation.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>
      <div className="header-action">
        <AudienceAction audience="provider" className="button button-outline" />
      </div>
      <MobileNavigation items={navigation}>
        <AudienceAction audience="provider" className="button button-outline" />
      </MobileNavigation>
    </header>
  );
}
