"use client";

import { useEffect, useState } from "react";
import { supabase, type Actividad, type Profile } from "@/lib/supabase";
import { formatFechaCorta, formatHora } from "@/lib/utils";

interface ClaseForm {
  actividad_id: string;
  profesor_id: string;
  fecha: string;
  hora_inicio: string;
  hora_fin: string;
  capacidad_max: number;
  sala: string;
  notas: string;
}

const FORM_INICIAL: ClaseForm = {
  actividad_id: "",
  profesor_id: "",
  fecha: "",
  hora_inicio: "",
  hora_fin: "",
  capacidad_max: 15,
  sala: "",
  notas: "",
};

export default function AdminClases() {
  const [clases, setClases] = useState<any[]>([]);
  const [actividades, setActividades] = useState<Actividad[]>([]);
  const [profesores, setProfesores] = useState<Profile[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<ClaseForm>(FORM_INICIAL);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filtroFecha, setFiltroFecha] = useState("");

  const cargar = async () => {
    const query = supabase
      .from("clases_detalle")
      .select("*")
      .order("fecha", { ascending: true })
      .order("hora_inicio", { ascending: true });

    if (filtroFecha) query.eq("fecha", filtroFecha);

    const [{ data: clasesData }, { data: actsData }, { data: profsData }] = await Promise.all([
      query,
      supabase.from("actividades").select("*").eq("activa", true).order("nombre"),
      supabase.from("profiles").select("*").eq("rol", "profesor").order("nombre"),
    ]);

    setClases(clasesData || []);
    setActividades(actsData || []);
    setProfesores(profsData || []);
    setLoading(false);
  };

  useEffect(() => { cargar(); }, [filtroFecha]);

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const { error } = await supabase.from("clases").insert({
      actividad_id: form.actividad_id,
      profesor_id: form.profesor_id || null,
      fecha: form.fecha,
      hora_inicio: form.hora_inicio,
      hora_fin: form.hora_fin,
      capacidad_max: form.capacidad_max,
      sala: form.sala || null,
      notas: form.notas || null,
    });

    setSaving(false);
    if (!error) {
      setShowModal(false);
      setForm(FORM_INICIAL);
      cargar();
    }
  };

  const handleCancelarClase = async (id: string) => {
    if (!confirm("¿Cancelar esta clase?")) return;
    await supabase.from("clases").update({ estado: "cancelada" }).eq("id", id);
    cargar();
  };

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Clases</h1>
          <p className="text-gray-500 text-sm">Gestión de horarios y turnos</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl font-bold text-sm transition-colors"
        >
          + Nueva Clase
        </button>
      </div>

      {/* Filtro fecha */}
      <div className="mb-4 flex gap-3 items-center">
        <label className="text-sm font-semibold text-gray-600">Filtrar por fecha:</label>
        <input
          type="date"
          value={filtroFecha}
          onChange={(e) => setFiltroFecha(e.target.value)}
          className="border-2 border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-red-500"
        />
        {filtroFecha && (
          <button onClick={() => setFiltroFecha("")} className="text-xs text-red-600 hover:underline">Limpiar</button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : clases.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center text-gray-400 border border-gray-100">
          <div className="text-4xl mb-2">📅</div>
          <p>No hay clases programadas</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-4 py-3 font-bold text-gray-600">Actividad</th>
                  <th className="text-left px-4 py-3 font-bold text-gray-600">Profesor</th>
                  <th className="text-left px-4 py-3 font-bold text-gray-600">Fecha</th>
                  <th className="text-left px-4 py-3 font-bold text-gray-600">Horario</th>
                  <th className="text-left px-4 py-3 font-bold text-gray-600">Alumnos</th>
                  <th className="text-left px-4 py-3 font-bold text-gray-600">Estado</th>
                  <th className="text-right px-4 py-3 font-bold text-gray-600">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {clases.map((clase) => (
                  <tr key={clase.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: clase.actividad_color }}></div>
                        <span className="font-semibold">{clase.actividad_nombre}</span>
                      </div>
                      {clase.sala && <p className="text-xs text-gray-400">{clase.sala}</p>}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {clase.profesor_nombre ? `${clase.profesor_nombre} ${clase.profesor_apellido}` : "-"}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{formatFechaCorta(clase.fecha)}</td>
                    <td className="px-4 py-3 font-medium">{formatHora(clase.hora_inicio)} - {formatHora(clase.hora_fin)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className={clase.capacidad_actual >= clase.capacidad_max ? "text-red-600 font-bold" : "text-gray-700"}>
                          {clase.capacidad_actual}/{clase.capacidad_max}
                        </span>
                        <div className="w-16 bg-gray-200 rounded-full h-1.5">
                          <div
                            className="h-1.5 rounded-full"
                            style={{
                              width: `${Math.min((clase.capacidad_actual / clase.capacidad_max) * 100, 100)}%`,
                              backgroundColor: clase.capacidad_actual >= clase.capacidad_max ? "#DC2626" : "#10B981",
                            }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-bold ${
                        clase.estado === "activa" ? "bg-green-100 text-green-700" :
                        clase.estado === "cancelada" ? "bg-red-100 text-red-700" :
                        "bg-gray-100 text-gray-700"
                      }`}>
                        {clase.estado}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {clase.estado === "activa" && (
                        <button
                          onClick={() => handleCancelarClase(clase.id)}
                          className="text-xs text-red-600 hover:text-red-800 font-semibold"
                        >
                          Cancelar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal nueva clase */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-black text-lg">Nueva Clase</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <form onSubmit={handleGuardar} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">ACTIVIDAD *</label>
                <select
                  value={form.actividad_id}
                  onChange={(e) => setForm({ ...form, actividad_id: e.target.value })}
                  required
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500"
                >
                  <option value="">Seleccionar actividad...</option>
                  {actividades.map((a) => (
                    <option key={a.id} value={a.id}>{a.nombre}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">PROFESOR</label>
                <select
                  value={form.profesor_id}
                  onChange={(e) => setForm({ ...form, profesor_id: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500"
                >
                  <option value="">Sin profesor asignado</option>
                  {profesores.map((p) => (
                    <option key={p.id} value={p.id}>{p.nombre} {p.apellido}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">FECHA *</label>
                <input
                  type="date"
                  value={form.fecha}
                  onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                  required
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">HORA INICIO *</label>
                  <input
                    type="time"
                    value={form.hora_inicio}
                    onChange={(e) => setForm({ ...form, hora_inicio: e.target.value })}
                    required
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">HORA FIN *</label>
                  <input
                    type="time"
                    value={form.hora_fin}
                    onChange={(e) => setForm({ ...form, hora_fin: e.target.value })}
                    required
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">CAPACIDAD MÁXIMA</label>
                  <input
                    type="number"
                    value={form.capacidad_max}
                    onChange={(e) => setForm({ ...form, capacidad_max: parseInt(e.target.value) })}
                    min={1}
                    max={100}
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1">SALA</label>
                  <input
                    type="text"
                    value={form.sala}
                    onChange={(e) => setForm({ ...form, sala: e.target.value })}
                    placeholder="Ej: Sala A"
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">NOTAS</label>
                <textarea
                  value={form.notas}
                  onChange={(e) => setForm({ ...form, notas: e.target.value })}
                  placeholder="Información adicional..."
                  rows={2}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 border-2 border-gray-200 rounded-xl font-bold text-sm text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm transition-colors disabled:opacity-60"
                >
                  {saving ? "Guardando..." : "Crear Clase"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
