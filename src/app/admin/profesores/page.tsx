"use client";

import { useEffect, useState } from "react";
import { supabase, type Profile } from "@/lib/supabase";

export default function AdminProfesores() {
  const [profesores, setProfesores] = useState<Profile[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", nombre: "", apellido: "", telefono: "" });
  const [error, setError] = useState("");

  const cargar = async () => {
    const { data } = await supabase.from("profiles").select("*").eq("rol", "profesor").order("nombre");
    setProfesores(data || []);
    setLoading(false);
  };

  useEffect(() => { cargar(); }, []);

  const handleCrear = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: { nombre: form.nombre, apellido: form.apellido, rol: "profesor" },
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setSaving(false);
      return;
    }

    if (data.user) {
      await supabase.from("profiles").update({
        rol: "profesor",
        telefono: form.telefono || null,
      }).eq("id", data.user.id);
    }

    setSaving(false);
    setShowModal(false);
    setForm({ email: "", password: "", nombre: "", apellido: "", telefono: "" });
    cargar();
  };

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Profesores</h1>
          <p className="text-gray-500 text-sm">Gestión del equipo docente</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl font-bold text-sm"
        >
          + Nuevo Profesor
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center h-40 items-center">
          <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : profesores.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center text-gray-400 border border-gray-100">
          <div className="text-4xl mb-2">👤</div>
          <p>No hay profesores registrados</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {profesores.map((prof) => (
            <div key={prof.id} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center font-black text-amber-700 text-lg">
                  {prof.nombre[0]}{prof.apellido[0]}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">{prof.nombre} {prof.apellido}</h3>
                  <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-bold">PROFESOR</span>
                </div>
              </div>
              <div className="space-y-1 text-sm text-gray-500">
                <p>📧 {prof.email}</p>
                {prof.telefono && <p>📱 {prof.telefono}</p>}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-black text-lg">Nuevo Profesor</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <form onSubmit={handleCrear} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">NOMBRE *</label>
                  <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required placeholder="Juan" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">APELLIDO *</label>
                  <input value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })} required placeholder="García" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">EMAIL *</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required placeholder="profesor@sportmax.com" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">CONTRASEÑA *</label>
                <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={6} placeholder="••••••••" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">TELÉFONO</label>
                <input value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} placeholder="+54 11 1234-5678" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500" />
              </div>
              {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">{error}</div>}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 border-2 border-gray-200 rounded-xl font-bold text-sm text-gray-600 hover:bg-gray-50">Cancelar</button>
                <button type="submit" disabled={saving} className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm disabled:opacity-60">
                  {saving ? "Creando..." : "Crear Profesor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
