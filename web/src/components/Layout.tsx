import { useLayoutEffect, useState } from "react";
import { NavLink, Outlet } from "react-router";

type Theme = "dark" | "light";

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

function ThemeIcon({ theme }: { theme: Theme }) {
  if (theme === "dark") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M15.2 3.2A8.8 8.8 0 1 0 20.8 14 7 7 0 0 1 15.2 3.2Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M12 2.8v2.2M12 19v2.2M2.8 12h2.2M19 12h2.2M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4 17 7M7 17l-1.6 1.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HostAvatar() {
  return (
    <svg className="avatar" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="32" fill="var(--color-surface)" />
      <circle cx="32" cy="24" r="11" fill="var(--color-avatar-face)" />
      <path d="M16 52c2-10 10-16 16-16s14 6 16 16" fill="var(--color-accent)" />
      <circle cx="28" cy="23" r="1.4" fill="var(--color-avatar-eye)" />
      <circle cx="36" cy="23" r="1.4" fill="var(--color-avatar-eye)" />
    </svg>
  );
}

export function Layout() {
  const [theme, setTheme] = useState<Theme>("dark");

  useLayoutEffect(() => {
    applyTheme(theme);
  }, [theme]);

  return (
    <div className="app">
      <header className="topbar">
        <NavLink className="brand" to="/">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <defs>
                <linearGradient id="brand-gradient" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="var(--color-brand-from)" />
                  <stop offset="0.5" stopColor="var(--color-accent)" />
                  <stop offset="1" stopColor="var(--color-brand-to)" />
                </linearGradient>
              </defs>
              <rect
                x="3"
                y="5"
                width="18"
                height="16"
                rx="2"
                fill="none"
                stroke="url(#brand-gradient)"
                strokeWidth="1.8"
              />
              <path
                d="M3 9h18M8 3v4M16 3v4"
                fill="none"
                stroke="url(#brand-gradient)"
                strokeWidth="1.8"
              />
            </svg>
          </span>
          Calendar
        </NavLink>
        <nav className="nav">
          <NavLink to="/book">Записаться</NavLink>
          <NavLink to="/admin">Админка</NavLink>
          <button
            className="theme-toggle"
            type="button"
            aria-label="Переключить тему"
            onClick={() => setTheme((current) => (current === "dark" ? "light" : "dark"))}
          >
            <ThemeIcon theme={theme} />
          </button>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
