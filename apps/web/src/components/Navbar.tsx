import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { homePathFor } from "@/lib/roles";
import Button from "@/components/ui/Button";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const links = [
    { to: "/", label: "Beranda" },
    { to: "/plans", label: "Paket" },
    ...(isAuthenticated && user
      ? [
          {
            to: homePathFor(user.role),
            label: user.role === "admin" ? "Admin" : "Dashboard",
          },
        ]
      : []),
  ];

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link to="/" className="text-lg font-bold text-white">
          Cloud<span className="text-indigo-400">Rent</span>
        </Link>

        <ul className="flex items-center gap-6">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  `text-sm transition ${
                    isActive ? "text-white" : "text-slate-400 hover:text-white"
                  }`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <span className="text-sm text-slate-400">{user?.name}</span>
              <Button variant="outline" onClick={handleLogout}>
                Keluar
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="outline">Masuk</Button>
              </Link>
              <Link to="/register">
                <Button>Daftar</Button>
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}