"use client";

import { useEffect, useState } from "react";
import { supabase, type Actividad } from "@/lib/supabase";

const ICONOS = ["🥊", "⚡", "🏊", "🧘", "🚴", "💃", "🏃", "🤸", "🏋️", "⚽", "🎾", "🥋"];
const COLORES = ["#DC2626","#F59E0B","#3B82F6","#8B5CF6","#10B981","#F97316","#06B6D4","#EC4899","#84CC16","#6366F1"];

export default function AdminActividades() {
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ nombre: "", descripcion: "", color: "#DC2626", icono: "🏋️" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const cargar = async () => {
    const { data } = await supabase.from("actividades").select("*").order("nombre");
    setActividades(data || []);
    setLoading(false);
  };

  useEffect(() => { cargar(); }, []);

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await supabase.from("actividades").insert(form);
    setSaving(false);
    setShowModal(false);
    setForm({ nombre: "", descripcion: "", color: "#DC2626", icono: "🏋️" });
    cargar();
  };

  const toggleActiva = async (id: string, activa: boolean) => {
    await supabase.from("actividades").update({ activa: !activa }).eq("id", id);
    cargar();
  };

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Actividades</h1>
          <p className="text-gray-500 text-sm">Clases y disciplinas del gimnasio</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl font-bold text-sm"
        >
          + Nueva
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center h-40 items-center">
          <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {actividades.map((act) => (
            <div key={act.id} className={`bg-white rounded-2xl border-2 p-5 shadow-sm transition-all ${!act.activa ? "opacity-50" : ""}`} style={{ borderColor: act.color }}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{ backgroundColor: act.color + "20" }}>
                    {act.icono}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{act.nombre}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${act.activa ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                      {act.activa ? "Activa" : "Inactiva"}
                    </span>
                  </div>
                </div>
              </div>
              {act.descripcion && <p className="text-xs text-gray-500 mb-3">{act.descripcion}</p>}
              <button
                onClick={() => toggleActiva(act.id, act.activa)}
                className="w-full py-2 text-xs font-bold rounded-lg border-2 transition-colors"
                style={{ borderColor: act.color, color: act.color }}
              >
                {act.activa ? "Desactivar" : "Activar"}
              </button>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-black text-lg">Nueva Actividad</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <form onSubmit={handleGuardar} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">NOMBRE *</label>
                <input
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  required
                  placeholder="Ej: Muay Thai"
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">DESCRIPCIÓN</label>
                <input
                  value={form.descripcion}
                  onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                  placeholder="Descripción breve..."
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-2">ÍCONO</label>
                <div className="flex flex-wrap gap-2">
                  {ICONOS.map((ico) => (
                    <button
                      key={ico}
                      type="button"
                      onClick={() => setForm({ ...form, icono: ico })}
                      className={`w-10 h-10 text-xl rounded-lg border-2 transition-all ${form.icono === ico ? "border-red-500 bg-red-50" : "border-gray-200 hover:border-gray-400"}`}
                    >
                      {ico}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-2">COLOR</label>
                <div className="flex flex-wrap gap-2">
                  {COLORES.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setForm({ ...form, color })}
                      className={`w-8 h-8 rounded-full border-4 transition-all ${form.color === color ? "border-gray-900 scale-110" : "border-transparent"}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 border-2 border-gray-200 rounded-xl font-bold text-sm text-gray-600 hover:bg-gray-50">Cancelar</button>
                <button type="submit" disabled={saving} className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm disabled:opacity-60">
                  {saving ? "Guardando..." : "Crear"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
