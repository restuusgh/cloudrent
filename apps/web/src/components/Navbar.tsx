import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Button from "../components/ui/Button";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { to: "/", label: "Beranda" },
    { to: "/plans", label: "Paket" },
    ...(isAuthenticated ? [{ to: "/dashboard", label: "Dashboard" }] : []),
  ];

  function handleLogout() {
    logout();
    setMenuOpen(false);
    navigate("/");
  }

  const navLinks = (mobile = false) => links.map((link) => (
    <li key={link.to}>
      <NavLink
        to={link.to}
        end={link.to === "/"}
        onClick={() => mobile && setMenuOpen(false)}
        className={({ isActive }) =>
          `block rounded-lg px-3 py-2 text-sm transition ${
            isActive ? "text-white" : "text-slate-400 hover:text-white"
          } ${mobile ? "" : "px-0 py-2"}`
        }
      >
        {link.label}
      </NavLink>
    </li>
  ));

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
      <nav aria-label="Navigasi utama" className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-x-4 px-4 py-3 sm:px-6">
        <Link to="/" className="shrink-0 text-lg font-bold text-white" onClick={() => setMenuOpen(false)}>
          Cloud<span className="text-indigo-400">Rent</span>
        </Link>

        <ul className="hidden items-center gap-6 md:flex">{navLinks()}</ul>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <span className="max-w-40 truncate text-sm text-slate-400">{user?.name}</span>
              <Button variant="outline" onClick={handleLogout}>Keluar</Button>
            </>
          ) : (
            <>
              <Link to="/login"><Button variant="outline">Masuk</Button></Link>
              <Link to="/register"><Button>Daftar</Button></Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 text-slate-200 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 md:hidden"
        >
          <span aria-hidden className="text-xl leading-none">{menuOpen ? "×" : "☰"}</span>
        </button>

        {menuOpen && (
          <div id="mobile-navigation" className="basis-full border-t border-white/10 pt-3 md:hidden">
            <ul className="grid gap-1">{navLinks(true)}</ul>
            <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-white/10 pt-3">
              {isAuthenticated ? (
                <>
                  <span className="min-w-0 flex-1 truncate text-sm text-slate-400">{user?.name}</span>
                  <Button variant="outline" onClick={handleLogout}>Keluar</Button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMenuOpen(false)}><Button variant="outline">Masuk</Button></Link>
                  <Link to="/register" onClick={() => setMenuOpen(false)}><Button>Daftar</Button></Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
