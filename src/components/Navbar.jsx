import { useEffect, useRef, useState } from "react";
import { Icon } from "../iconMap.jsx";

function Navbar({ brand, nav, theme, onThemeToggle, onResumeOpen }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState("");
  const menuButtonRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    const closeOutside = (event) => {
      if (!menuButtonRef.current?.closest("header")?.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [isOpen]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 16);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const sectionHrefs = ["#home", ...nav.map((item) => item.href), "#skills"];
    const sections = [...new Set(sectionHrefs)].map((href) => document.querySelector(href)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visibleEntry) {
          const href = `#${visibleEntry.target.id}`;
          setActiveHref(nav.some((item) => item.href === href) ? href : "");
        }
      },
      { threshold: [0.25, 0.45, 0.65], rootMargin: "-18% 0px -55% 0px" },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [nav]);

  return (
    <header className={`navbar ${isScrolled ? "is-scrolled" : ""}`}>
      <div className="navbar-inner">
      <a className="brand" href="#home" onClick={() => setIsOpen(false)}>
        <span className="brand-mark">
          <Icon name="Code2" size={18} />
        </span>
        {brand}
      </a>
      <button
        ref={menuButtonRef}
        className="icon-button menu-button"
        type="button"
        aria-label="Toggle navigation"
        aria-expanded={isOpen}
        aria-controls="primary-navigation"
        onClick={() => setIsOpen((value) => !value)}
      >
        <Icon name={isOpen ? "X" : "Menu"} />
      </button>
      <nav id="primary-navigation" className={`nav-links ${isOpen ? "is-open" : ""}`} aria-label="Primary navigation">
        {nav.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className={activeHref === item.href ? "is-active" : ""}
            aria-current={activeHref === item.href ? "location" : undefined}
            onClick={() => setIsOpen(false)}
          >
            {item.label}
          </a>
        ))}
        <button
          className="icon-button theme-button"
          type="button"
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          onClick={onThemeToggle}
        >
          <Icon name={theme === "dark" ? "Sun" : "Moon"} />
        </button>
        <button className="nav-resume" type="button" onClick={() => { if (isOpen) menuButtonRef.current?.focus(); setIsOpen(false); onResumeOpen(); }}>
          Resume
        </button>
      </nav>
      </div>
    </header>
  );
}

export default Navbar;
