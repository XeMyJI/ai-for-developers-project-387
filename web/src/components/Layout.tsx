import { NavLink, Outlet } from "react-router";
import { ThemeToggle } from "./ThemeToggle.tsx";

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
          <ThemeToggle />
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
