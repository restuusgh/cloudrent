import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import HeaderCustomer from "@/components/customers/HeaderCustomer";
import SidebarCustomer from "@/components/customers/SidebarCustomer";
import { useAuth } from "@/hooks/useAuth";

const CustomerLayout = ({ onLogout }: { onLogout?: () => void }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout =
    onLogout ??
    (() => {
      logout();
      navigate("/login", { replace: true });
    });

  return (
    <div className="relative isolate flex min-h-screen bg-slate-950 text-slate-200">
      {/* Gumpalan warna di belakang kaca */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-fuchsia-500/40 blur-3xl" />
        <div className="absolute -bottom-32 -right-20 h-[28rem] w-[28rem] rounded-full bg-cyan-400/30 blur-3xl" />
        <div className="absolute left-1/2 top-1/3 h-80 w-80 rounded-full bg-indigo-500/35 blur-3xl" />
        <div className="absolute right-[12%] top-[14%] h-36 w-36 rounded-full bg-gradient-to-br from-sky-300/70 to-violet-600/70" />
        <div className="absolute bottom-[10%] left-[18%] h-44 w-44 rounded-full bg-gradient-to-br from-pink-400/60 to-orange-400/60" />
      </div>

      <SidebarCustomer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onLogout={handleLogout}
      />

      <div className="min-w-0 flex-1">
        <HeaderCustomer
          onMenuClick={() => setMenuOpen(true)}
          onLogout={handleLogout}
        />
        <main className="p-5 lg:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default CustomerLayout;