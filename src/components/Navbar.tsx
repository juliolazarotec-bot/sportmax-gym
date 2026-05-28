"use client";

import { useRouter, usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";

interface NavbarProps {
  nombre: string;
  rol: string;
}

export default function Navbar({ nombre, rol }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const links = {
    admin: [
      { href: "/admin", label: "Dashboard", icon: "📊" },
      { href: "/admin/clases", label: "Clases", icon: "📅" },
      { href: "/admin/actividades", label: "Actividades", icon: "🏋️" },
      { href: "/admin/profesores", label: "Profesores", icon: "👤" },
      { href: "/admin/reservas", label: "Reservas", icon: "📋" },
    ],
    profesor: [
      { href: "/profesor", label: "Mis Clases", icon: "📅" },
      { href: "/profesor/reservas", label: "Alumnos", icon: "👥" },
    ],
    cliente: [
      { href: "/cliente", label: "Reservar", icon: "🎯" },
      { href: "/cliente/mis-reservas", label: "Mis Reservas", icon: "📋" },
    ],
  };

  const navLinks = links[rol as keyof typeof links] || links.cliente;

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  return (
    <>
      {/* Top bar */}
      <header className="bg-gray-900 text-white sticky top-0 z-50 shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center font-black text-sm"
              style={{ background: "linear-gradient(135deg, #DC2626, #991B1B)" }}
            >
              SM
            </div>
            <span className="font-black text-lg tracking-wider hidden sm:block">SPORT MAX</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs text-gray-400">Hola,</p>
              <p className="text-sm font-semibold">{nombre}</p>
            </div>
            <span className={`text-xs px-2 py-1 rounded-full font-bold ${
              rol === "admin"
                ? "bg-red-600 text-white"
                : rol === "profesor"
                ? "bg-amber-500 text-black"
                : "bg-green-600 text-white"
            }`}>
              {rol.toUpperCase()}
            </span>
            <button
              onClick={handleLogout}
              className="text-xs text-gray-400 hover:text-white transition-colors px-2 py-1 rounded border border-gray-700 hover:border-gray-500"
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      {/* Bottom nav (mobile) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-800 z-50 sm:hidden">
        <div className="flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`flex-1 flex flex-col items-center py-2 text-xs transition-colors ${
                pathname === link.href
                  ? "text-red-500"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <span className="text-lg">{link.icon}</span>
              <span>{link.label}</span>
            </a>
          ))}
        </div>
      </nav>

      {/* Side nav (desktop) */}
      <aside className="hidden sm:flex flex-col fixed left-0 top-[57px] bottom-0 w-48 bg-gray-900 border-r border-gray-800 z-40 py-4">
        {navLinks.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className={`flex items-center gap-3 px-4 py-3 text-sm font-medium transition-all mx-2 rounded-lg ${
              pathname === link.href
                ? "bg-red-600 text-white"
                : "text-gray-400 hover:bg-gray-800 hover:text-white"
            }`}
          >
            <span>{link.icon}</span>
            {link.label}
          </a>
        ))}
      </aside>
    </>
  );
}
