"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase, type Profile } from "@/lib/supabase";
import Navbar from "@/components/Navbar";

export default function ClienteLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/"); return; }

      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      if (!data) { router.push("/"); return; }

      if (data.rol === "admin") { router.push("/admin"); return; }
      if (data.rol === "profesor") { router.push("/profesor"); return; }

      setProfile(data);
      setLoading(false);
    };
    checkAuth();
  }, [router]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">
      <div className="text-white text-center">
        <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p>Cargando...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar nombre={`${profile!.nombre} ${profile!.apellido}`} rol="cliente" />
      <main className="sm:ml-48 pb-20 sm:pb-0 min-h-screen">
        {children}
      </main>
    </div>
  );
}
