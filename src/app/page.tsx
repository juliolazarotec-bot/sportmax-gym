"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();
  const [modo, setModo] = useState<"login" | "registro">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    email: "",
    password: "",
    nombre: "",
    apellido: "",
    telefono: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    });

    if (error) {
      setError("Email o contraseña incorrectos");
      setLoading(false);
      return;
    }

    // Obtener rol
    const { data: profile } = await supabase
      .from("profiles")
      .select("rol")
      .eq("id", data.user.id)
      .single();

    if (profile?.rol === "admin") router.push("/admin");
    else if (profile?.rol === "profesor") router.push("/profesor");
    else router.push("/cliente");
  };

  const handleRegistro = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error: signUpError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          nombre: form.nombre,
          apellido: form.apellido,
          rol: "cliente",
        },
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    // Iniciar sesión inmediatamente después del registro
    const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    });

    if (loginError || !loginData.user) {
      setError("Cuenta creada. Iniciá sesión con tu email y contraseña.");
      setModo("login");
      setLoading(false);
      return;
    }

    // Actualizar teléfono si se ingresó
    if (form.telefono) {
      await supabase
        .from("profiles")
        .update({ telefono: form.telefono })
        .eq("id", loginData.user.id);
    }

    router.push("/cliente");
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "linear-gradient(135deg, #111827 0%, #1F2937 50%, #111827 100%)" }}>

      {/* Header */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">

        {/* Logo */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4" style={{ background: "linear-gradient(135deg, #DC2626, #991B1B)" }}>
            <span className="text-white text-3xl font-black">SM</span>
          </div>
          <h1 className="text-4xl font-black text-white tracking-widest">SPORT MAX</h1>
          <p className="text-gray-400 mt-1 text-sm">Tu mejor versión empieza aquí</p>
        </div>

        {/* Card */}
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-fade-in">

          {/* Tabs */}
          <div className="flex">
            <button
              onClick={() => setModo("login")}
              className={`flex-1 py-4 font-bold text-sm transition-all ${
                modo === "login"
                  ? "bg-red-600 text-white"
                  : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              }`}
            >
              INICIAR SESIÓN
            </button>
            <button
              onClick={() => setModo("registro")}
              className={`flex-1 py-4 font-bold text-sm transition-all ${
                modo === "registro"
                  ? "bg-red-600 text-white"
                  : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              }`}
            >
              REGISTRARSE
            </button>
          </div>

          <form
            onSubmit={modo === "login" ? handleLogin : handleRegistro}
            className="p-8 space-y-4"
          >
            {modo === "registro" && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">NOMBRE</label>
                    <input
                      name="nombre"
                      value={form.nombre}
                      onChange={handleChange}
                      required
                      placeholder="Juan"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">APELLIDO</label>
                    <input
                      name="apellido"
                      value={form.apellido}
                      onChange={handleChange}
                      required
                      placeholder="Pérez"
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500 transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">TELÉFONO (opcional)</label>
                  <input
                    name="telefono"
                    value={form.telefono}
                    onChange={handleChange}
                    placeholder="+54 11 1234-5678"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500 transition-colors"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">EMAIL</label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="tu@email.com"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">CONTRASEÑA</label>
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                required
                placeholder="••••••••"
                minLength={6}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-red-500 transition-colors"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl font-black text-white text-sm tracking-wider transition-all disabled:opacity-60 pulse-red"
              style={{ background: "linear-gradient(135deg, #DC2626, #991B1B)" }}
            >
              {loading
                ? "CARGANDO..."
                : modo === "login"
                ? "ENTRAR"
                : "CREAR CUENTA"}
            </button>
          </form>
        </div>

        {/* Actividades preview */}
        <div className="mt-8 flex flex-wrap justify-center gap-2 max-w-md animate-fade-in">
          {["🥊 Boxeo", "🦵 Kickboxing", "🏊 Natación libre", "💧 Aquagym", "⚡ CrossFit", "🏋️ Powerlifting", "🏅 Weightlifting", "💪 Calistenia", "💃 Zumba"].map((act) => (
            <span
              key={act}
              className="px-3 py-1 rounded-full text-xs font-semibold text-gray-300 border border-gray-700"
            >
              {act}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
