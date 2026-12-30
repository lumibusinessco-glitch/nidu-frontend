"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import type { NavigationItem } from "../content/landing";

type MobileNavigationProps = {
  items: readonly NavigationItem[];
  children: ReactNode;
};

export function MobileNavigation({ items, children }: MobileNavigationProps) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const id = useId();

  function navigateToSection(href: NavigationItem["href"]) {
    setOpen(false);
    document.getElementById(href.slice(1))?.focus({ preventScroll: true });
  }

  return (
    <div
      className="mobile-navigation"
      onKeyDown={(event) => {
        const isInsideDialog =
          event.target instanceof Element && event.target.closest("dialog");

        if (event.key === "Escape" && open && !isInsideDialog) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <button
        ref={toggle}
        type="button"
        className="menu-toggle"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path
            d={open ? "m6 6 12 12M6 18 18 6" : "M4 6h16M4 12h16M4 18h16"}
          />
        </svg>
        {open ? "Cerrar" : "Menú"}
      </button>
      <nav
        id={id}
        className="mobile-menu"
        aria-label="Navegación móvil"
        hidden={!open}
      >
        {items.map((item) => (
          <a
            key={item.href}
            href={item.href}
            onClick={() => navigateToSection(item.href)}
          >
            {item.label}
          </a>
        ))}
        {children}
      </nav>
    </div>
  );
}
