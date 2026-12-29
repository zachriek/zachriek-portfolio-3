import React, { useEffect, useMemo, useRef, useState } from "react";
import { BrandMark } from "../components/BrandMark.jsx";
import { identity, portal, themeStorageKey } from "../config/portfolio.js";

const THEMES = [
  { slug: "blackmoney", name: "Blackmoney", light: false, bg: "#0b0b0a", line: "#161513", ink: "#ebe6db", accent: "#e7c58a", dim: "#7a766a", chrome: "#a9a49a" },
  { slug: "paper", name: "Paper", light: true, bg: "#f6f2e9", line: "#ece6d9", ink: "#1d1c1a", accent: "#b4532a", dim: "#787469", chrome: "#4f4c45" },
  { slug: "sora", name: "Sora", light: false, bg: "#0b1015", line: "#121b23", ink: "#d9e4ee", accent: "#4cc9f0", dim: "#627588", chrome: "#9ab0c4" },
  { slug: "circuit", name: "Circuit", light: false, bg: "#07110c", line: "#0d1f16", ink: "#d3f0dd", accent: "#3ddc84", dim: "#567a66", chrome: "#8fb89f" },
  { slug: "amber", name: "Amber", light: false, bg: "#0e0c08", line: "#19150e", ink: "#f1e6cc", accent: "#f7931a", dim: "#877656", chrome: "#bfa984" },
  { slug: "indigo", name: "Indigo", light: false, bg: "#0d0b14", line: "#171324", ink: "#e2dcf2", accent: "#a97bff", dim: "#746c91", chrome: "#aba2c9" },
  { slug: "crimson", name: "Crimson", light: false, bg: "#140a0a", line: "#211111", ink: "#f4e3d0", accent: "#ff8f1f", dim: "#8c6b62", chrome: "#c4a397" },
  { slug: "slate", name: "Slate", light: false, bg: "#111214", line: "#1b1d21", ink: "#d6d8dc", accent: "#9aa5b1", dim: "#6e747d", chrome: "#9da3ad" },
];

function readInitialTheme() {
  try {
    const saved = localStorage.getItem(themeStorageKey);
    if (saved) {
      const idx = THEMES.findIndex((t) => t.slug === saved);
      if (idx >= 0) return idx;
    }
  } catch {}
  return 0;
}

function applyThemeVars(theme) {
  const root = document.documentElement;
  root.style.colorScheme = theme.light ? "light" : "dark";
  document.body.style.setProperty("--bg", theme.bg);
  document.body.style.setProperty("--line", theme.line);
  document.body.style.setProperty("--ink", theme.ink);
  document.body.style.setProperty("--accent", theme.accent);
  document.body.style.setProperty("--dim", theme.dim);
  document.body.style.setProperty("--chrome", theme.chrome);
}

export function HubPage() {
  const primaryItems = useMemo(() => portal?.primary || [], []);
  const otherItems = useMemo(() => portal?.others || [], []);
  const allItems = useMemo(() => [...primaryItems, ...otherItems], [primaryItems, otherItems]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [themeIndex, setThemeIndex] = useState(readInitialTheme);
  const linkRefs = useRef([]);

  const currentTheme = THEMES[themeIndex] || THEMES[0];
  const activeItem = allItems[activeIndex] || allItems[0];

  useEffect(() => {
    applyThemeVars(currentTheme);
  }, [currentTheme]);

  const cycleTheme = () => {
    setThemeIndex((prev) => {
      const next = (prev + 1) % THEMES.length;
      try {
        localStorage.setItem(themeStorageKey, THEMES[next].slug);
      } catch {}
      return next;
    });
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      const key = event.key;

      if (key === "ArrowDown" || key === "j") {
        event.preventDefault();
        setActiveIndex((prev) => (prev + 1) % allItems.length);
        return;
      }
      if (key === "ArrowUp" || key === "k") {
        event.preventDefault();
        setActiveIndex((prev) => (prev - 1 + allItems.length) % allItems.length);
        return;
      }
      if (key === "t" || key === ":") {
        event.preventDefault();
        cycleTheme();
        return;
      }
      if (key === "Enter") {
        const tag = document.activeElement?.tagName;
        if (tag === "A" || tag === "BUTTON") return;
        event.preventDefault();
        const targetEl = linkRefs.current[activeIndex];
        if (targetEl) targetEl.click();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [allItems.length, activeIndex]);

  const formatNum = (index) => String(index + 1).padStart(2, "0");

  return (
    <div className="hub-root">
      <div className="hub-grid" aria-hidden="true" />

      <header className="hub-top">
        <a className="hub-brand" href="/" aria-current="page">
          <BrandMark />
          <span>{identity.domain}</span>
        </a>
        <button
          className="hub-theme-btn"
          type="button"
          onClick={cycleTheme}
          aria-label={`Change color theme (current: ${currentTheme.name})`}
        >
          <span className="hub-cmd-glyph" aria-hidden="true" />
          <span>:theme</span>
          <span className="hub-theme-name">{currentTheme.slug}</span>
        </button>
      </header>

      <main className="hub-main">
        <section className="hub-shell" aria-label="Portal navigation">
          <div className="hub-head">
            <p className="hub-eyebrow">
              <span className="hub-user">{identity.terminalUser}</span>
              <span className="hub-at">@</span>
              <span>{identity.domain}</span>
              <span className="hub-sep">·</span>
              <span className="hub-path">~/index</span>
            </p>
            <h1 className="hub-title serif">{identity.name}</h1>
            <p className="hub-tagline">// {identity.tagline}</p>
          </div>

          <nav className="hub-primary" aria-label="Primary destinations">
            {primaryItems.map((item, idx) => {
              const isActive = activeIndex === idx;
              const isPortfolio = Boolean(item.internal);
              return (
                <a
                  key={item.label}
                  ref={(el) => {
                    linkRefs.current[idx] = el;
                  }}
                  href={item.href}
                  target={isPortfolio ? undefined : "_blank"}
                  rel={isPortfolio ? undefined : "noopener noreferrer"}
                  className={[
                    "hub-card",
                    isPortfolio ? "is-featured" : "",
                    isActive ? "is-active" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                >
                  <div className="hub-card-top">
                    <span className="hub-idx">{formatNum(idx)}</span>
                    <span className={isPortfolio ? "hub-badge is-accent" : "hub-badge"}>
                      {item.tag}
                    </span>
                  </div>
                  <div className="hub-card-body">
                    <span className="hub-card-label">{item.label}</span>
                    <span className="hub-card-note">{item.note}</span>
                  </div>
                  <span className="hub-card-host">{item.display}</span>
                </a>
              );
            })}
          </nav>

          <section className="hub-directory" aria-label="Other destinations">
            <div className="hub-dir-head">
              <span className="hub-dir-cmd">
                <span className="hub-prompt">$</span> ls ~/links
              </span>
              <span className="hub-dir-count">{otherItems.length} entries</span>
            </div>

            <nav className="hub-list" aria-label="Projects and channels">
              {otherItems.map((item, offset) => {
                const idx = primaryItems.length + offset;
                const isActive = activeIndex === idx;
                return (
                  <a
                    key={item.label}
                    ref={(el) => {
                      linkRefs.current[idx] = el;
                    }}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={isActive ? "hub-row is-active" : "hub-row"}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onFocus={() => setActiveIndex(idx)}
                  >
                    <span className="hub-row-cursor" aria-hidden="true">
                      {isActive ? "▸" : ""}
                    </span>
                    <span className="hub-row-idx">{formatNum(idx)}</span>
                    <span className="hub-row-label">{item.label}</span>
                    <span className="hub-row-host">{item.display}</span>
                    <span className="hub-row-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </a>
                );
              })}
            </nav>
          </section>

          <footer className="hub-status" aria-hidden="true">
            <span className="hub-mode">NORMAL</span>
            <span className="hub-status-url">
              {activeItem?.internal ? activeItem.href : activeItem?.href}
            </span>
            <span className="hub-keys">j/k move · ↩ open · t theme</span>
          </footer>
        </section>
      </main>
    </div>
  );
}
