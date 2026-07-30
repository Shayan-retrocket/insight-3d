"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const links = [
  { href: "/residences", label: "Residences" },
  { href: "/districts", label: "Districts" },
  { href: "/villa", label: "Gesture villa" },
  { href: "/studio", label: "Studio" },
];

export function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const previousPathname = useRef(pathname);
  const resetOnRouteChange = useRef(false);

  const markNavigation = () => {
    resetOnRouteChange.current = true;
    setOpen(false);
  };

  useEffect(() => {
    document.body.classList.toggle("villa-route", pathname === "/villa");
    return () => document.body.classList.remove("villa-route");
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const main = document.querySelector<HTMLElement>("main");
    const footer = document.querySelector<HTMLElement>("footer");
    main?.setAttribute("inert", "");
    footer?.setAttribute("inert", "");

    const focusableElements = () =>
      [menuToggle.current, ...Array.from(menu.current?.querySelectorAll("a") ?? [])].filter(
        (
          element,
        ): element is HTMLAnchorElement | HTMLButtonElement =>
          element !== null,
      );

    const focusTimer = window.setTimeout(() => {
      menu.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    }, 60);

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        requestAnimationFrame(() => menuToggle.current?.focus());
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = focusableElements();
      const first = focusable[0];
      const last = focusable.at(-1);
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.classList.add("menu-is-open");
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("menu-is-open");
      main?.removeAttribute("inert");
      footer?.removeAttribute("inert");
    };
  }, [open]);

  useEffect(() => {
    if (previousPathname.current !== pathname) {
      previousPathname.current = pathname;
      if (resetOnRouteChange.current) {
        resetOnRouteChange.current = false;
        window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      }
      requestAnimationFrame(() => {
        document.getElementById("main-content")?.focus();
      });
    }
  }, [pathname]);

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="site-nav" data-open={open}>
        <Link
          className="wordmark"
          href="/"
          prefetch={false}
          aria-label="Insight home"
          onClick={markNavigation}
        >
          <span className="wordmark-mark" aria-hidden="true">
            I/
          </span>
          <span>INSIGHT</span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((link) => (
            <Link
              href={link.href}
              prefetch={false}
              key={link.href}
              aria-current={
                pathname === link.href || pathname.startsWith(`${link.href}/`)
                  ? "page"
                  : undefined
              }
              onClick={markNavigation}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <Link
          className="nav-enquire"
          href="/contact"
          prefetch={false}
          onClick={markNavigation}
        >
          Enquire <ArrowUpRight size={16} strokeWidth={1.7} />
        </Link>
        <button
          ref={menuToggle}
          className="menu-toggle"
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((current) => !current)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>
      <div
        ref={menu}
        className="mobile-menu"
        id="mobile-menu"
        role="dialog"
        aria-modal={open}
        aria-label="Navigation menu"
        aria-hidden={!open}
      >
        <div className="mobile-menu-lines" aria-hidden="true" />
        <nav aria-label="Mobile navigation">
          {links.map((link, index) => (
            <Link
              href={link.href}
              prefetch={false}
              key={link.href}
              tabIndex={open ? 0 : -1}
              aria-current={
                pathname === link.href || pathname.startsWith(`${link.href}/`)
                  ? "page"
                  : undefined
              }
              onClick={markNavigation}
            >
              <span>0{index + 1}</span>
              {link.label}
            </Link>
          ))}
          <Link
            href="/contact"
            prefetch={false}
            tabIndex={open ? 0 : -1}
            aria-current={pathname === "/contact" ? "page" : undefined}
            onClick={markNavigation}
          >
            <span>05</span>
            Enquire
          </Link>
        </nav>
        <p>Architecture first. Life always.</p>
      </div>
    </>
  );
}
