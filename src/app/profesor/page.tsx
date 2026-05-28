"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { formatFecha, formatHora, formatFechaCorta } from "@/lib/utils";

export default function ProfesorDashboard() {
  const [clases, setClases] = useState<any[]>([]);
  const [userId, setUserId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [claseSeleccionada, setClaseSeleccionada] = useState<string | null>(null);
  const [alumnos, setAlumnos] = useState<any[]>([]);
  const [loadingAlumnos, setLoadingAlumnos] = useState(false);
  const [exportando, setExportando] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      const hoy = new Date().toISOString().split("T")[0];
      const { data } = await supabase
        .from("clases_detalle")
        .select("*")
        .eq("profesor_id", user.id)
        .gte("fecha", hoy)
        .eq("estado", "activa")
        .order("fecha")
        .order("hora_inicio");

      setClases(data || []);
      setLoading(false);
    };
    load();
  }, []);

  const verAlumnos = async (claseId: string) => {
    setClaseSeleccionada(claseId);
    setLoadingAlumnos(true);

    const { data } = await supabase
      .from("reservas")
      .select(`
        *,
        cliente:profiles!reservas_cliente_id_fkey(nombre, apellido, email, telefono)
      `)
      .eq("clase_id", claseId)
      .eq("estado", "confirmada")
      .order("created_at");

    setAlumnos(data || []);
    setLoadingAlumnos(false);
  };

  const exportarExcel = async () => {
    setExportando(true);
    const response = await fetch(`/api/excel/${userId}`);
    if (response.ok) {
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `sportmax-mis-clases-${new Date().toLocaleDateString("es-AR").replace(/\//g, "-")}.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
    }
    setExportando(false);
  };

  const claseActual = clases.find((c) => c.id === claseSeleccionada);

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Mis Clases</h1>
          <p className="text-gray-500 text-sm">Próximas clases programadas</p>
        </div>
        <button
          onClick={exportarExcel}
          disabled={exportando}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 disabled:opacity-60 transition-colors"
        >
          {exportando ? "Exportando..." : "📊 Excel"}
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center h-40 items-center">
          <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : clases.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center text-gray-400 border border-gray-100">
          <div className="text-4xl mb-2">📅</div>
          <p>No tenés clases programadas próximamente</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {clases.map((clase) => {
            const porcentaje = (clase.capacidad_actual / clase.capacidad_max) * 100;
            const llena = clase.capacidad_actual >= clase.capacidad_max;

            return (
              <div
                key={clase.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
              >
                <div className="flex">
                  <div className="w-2 flex-shrink-0" style={{ backgroundColor: clase.actividad_color }}></div>
                  <div className="flex-1 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-gray-900 text-lg">{clase.actividad_nombre}</h3>
                        <p className="text-sm text-gray-500">
                          📅 {formatFechaCorta(clase.fecha)} • 🕐 {formatHora(clase.hora_inicio)} - {formatHora(clase.hora_fin)}
                          {clase.sala ? ` • 📍 ${clase.sala}` : ""}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className={`text-xl font-black ${llena ? "text-red-600" : "text-gray-900"}`}>
                          {clase.capacidad_actual}/{clase.capacidad_max}
                        </p>
                        <p className="text-xs text-gray-400">alumnos</p>
                      </div>
                    </div>

                    {/* Barra capacidad */}
                    <div className="w-full bg-gray-100 rounded-full h-2 mt-3">
                      <div
                        className="h-2 rounded-full transition-all"
                        style={{
                          width: `${Math.min(porcentaje, 100)}%`,
                          backgroundColor: llena ? "#DC2626" : clase.actividad_color,
                        }}
                      ></div>
                    </div>

                    <button
                      onClick={() => verAlumnos(clase.id)}
                      className="mt-3 text-sm font-semibold text-amber-600 hover:text-amber-800 transition-colors"
                    >
                      Ver lista de alumnos →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal alumnos */}
      {claseSeleccionada && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl max-h-[80vh] flex flex-col">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="font-black text-lg">{claseActual?.actividad_nombre}</h2>
                <p className="text-xs text-gray-500">
                  {formatFechaCorta(claseActual?.fecha)} • {formatHora(claseActual?.hora_inicio)}
                </p>
              </div>
              <button onClick={() => setClaseSeleccionada(null)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>

            <div className="overflow-y-auto flex-1 p-4">
              {loadingAlumnos ? (
                <div className="flex justify-center py-8">
                  <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : alumnos.length === 0 ? (
                <div className="text-center text-gray-400 py-8">
                  <div className="text-3xl mb-2">👥</div>
                  <p>Sin inscriptos aún</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {alumnos.map((a, idx) => (
                    <div key={a.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                      <span className="text-xs font-bold text-gray-400 w-5">{idx + 1}</span>
                      <div className="w-9 h-9 rounded-full bg-amber-100 flex items-center justify-center font-bold text-amber-700 text-sm">
                        {a.cliente.nombre[0]}{a.cliente.apellido[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm">{a.cliente.nombre} {a.cliente.apellido}</p>
                        <p className="text-xs text-gray-400 truncate">{a.cliente.email}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
