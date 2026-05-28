"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { formatFechaCorta, formatHora } from "@/lib/utils";

export default function MisReservas() {
  const [reservas, setReservas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState<"todas" | "confirmada" | "cancelada">("todas");

  const cargar = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("reservas")
      .select(`
        *,
        clase:clases!reservas_clase_id_fkey(
          fecha, hora_inicio, hora_fin, sala,
          actividad:actividades(nombre, color),
          profesor:profiles!clases_profesor_id_fkey(nombre, apellido)
        )
      `)
      .eq("cliente_id", user.id)
      .order("created_at", { ascending: false });

    setReservas(data || []);
    setLoading(false);
  };

  useEffect(() => { cargar(); }, []);

  const handleCancelar = async (reservaId: string) => {
    if (!confirm("¿Cancelar esta reserva?")) return;
    await fetch(`/api/reservas/${reservaId}`, { method: "DELETE" });
    cargar();
  };

  const reservasFiltradas = filtro === "todas"
    ? reservas
    : reservas.filter((r) => r.estado === filtro);

  const hoy = new Date().toISOString().split("T")[0];

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto animate-fade-in">
      <div className="mb-5">
        <h1 className="text-2xl font-black text-gray-900">Mis Reservas</h1>
        <p className="text-gray-500 text-sm">Historial de clases reservadas</p>
      </div>

      {/* Tabs filtro */}
      <div className="flex gap-2 mb-5">
        {(["todas", "confirmada", "cancelada"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFiltro(f)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all capitalize ${
              filtro === f ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {f === "todas" ? "Todas" : f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center h-40 items-center">
          <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : reservasFiltradas.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center text-gray-400 border border-gray-100">
          <div className="text-4xl mb-2">📋</div>
          <p>No tenés reservas {filtro !== "todas" ? filtro + "s" : ""}</p>
          <a href="/cliente" className="mt-3 inline-block text-sm text-red-600 font-semibold hover:underline">
            Reservar una clase →
          </a>
        </div>
      ) : (
        <div className="space-y-3">
          {reservasFiltradas.map((r) => {
            const esFutura = r.clase?.fecha >= hoy;
            const cancelable = r.estado === "confirmada" && esFutura;

            return (
              <div
                key={r.id}
                className={`bg-white rounded-2xl border overflow-hidden shadow-sm ${
                  r.estado === "cancelada" ? "border-gray-100 opacity-60" : "border-gray-100"
                }`}
              >
                <div className="flex">
                  <div className="w-1.5" style={{ backgroundColor: r.clase?.actividad?.color || "#9CA3AF" }}></div>
                  <div className="flex-1 p-4 flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="font-black text-gray-900">{r.clase?.actividad?.nombre}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                          r.estado === "confirmada" ? "bg-green-100 text-green-700" :
                          r.estado === "cancelada" ? "bg-red-100 text-red-700" :
                          "bg-blue-100 text-blue-700"
                        }`}>
                          {r.estado}
                        </span>
                        {esFutura && r.estado === "confirmada" && (
                          <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-bold">Próxima</span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">
                        📅 {formatFechaCorta(r.clase?.fecha)} • 🕐 {formatHora(r.clase?.hora_inicio)} - {formatHora(r.clase?.hora_fin)}
                      </p>
                      {r.clase?.profesor && (
                        <p className="text-xs text-gray-400">
                          👤 {r.clase.profesor.nombre} {r.clase.profesor.apellido}
                          {r.clase.sala ? ` • 📍 ${r.clase.sala}` : ""}
                        </p>
                      )}
                    </div>

                    {cancelable && (
                      <button
                        onClick={() => handleCancelar(r.id)}
                        className="text-xs text-red-500 font-bold border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors flex-shrink-0"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
