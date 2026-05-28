"use client";

import { useEffect, useState } from "react";
import { supabase, type ClaseDetalle } from "@/lib/supabase";
import { formatFecha, formatHora, formatFechaCorta } from "@/lib/utils";

export default function ClienteReservas() {
  const [clases, setClases] = useState<ClaseDetalle[]>([]);
  const [misReservas, setMisReservas] = useState<Set<string>>(new Set());
  const [userId, setUserId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [reservando, setReservando] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);
  const [filtroActividad, setFiltroActividad] = useState("");
  const [actividades, setActividades] = useState<string[]>([]);

  const cargar = async (uid: string) => {
    const hoy = new Date().toISOString().split("T")[0];

    const [{ data: clasesData }, { data: reservasData }, { data: actsData }] = await Promise.all([
      supabase
        .from("clases_detalle")
        .select("*")
        .gte("fecha", hoy)
        .eq("estado", "activa")
        .order("fecha")
        .order("hora_inicio"),
      supabase
        .from("reservas")
        .select("clase_id")
        .eq("cliente_id", uid)
        .eq("estado", "confirmada"),
      supabase.from("actividades").select("nombre").eq("activa", true).order("nombre"),
    ]);

    const reservaIds = new Set((reservasData || []).map((r: any) => r.clase_id));
    setMisReservas(reservaIds);
    setClases(clasesData || []);
    setActividades((actsData || []).map((a: any) => a.nombre));
    setLoading(false);
  };

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);
      await cargar(user.id);
    };
    init();
  }, []);

  const handleReservar = async (clase: ClaseDetalle) => {
    setReservando(clase.id);
    setMensaje(null);

    const { data: { session } } = await supabase.auth.getSession();
    const response = await fetch("/api/reservas", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${session?.access_token}`,
      },
      body: JSON.stringify({ clase_id: clase.id }),
    });

    const data = await response.json();

    if (response.ok) {
      setMisReservas((prev) => new Set([...prev, clase.id]));
      setMensaje({ tipo: "ok", texto: "✅ Reserva confirmada. Te enviamos un email de confirmación." });
      setClases((prev) => prev.map((c) =>
        c.id === clase.id ? { ...c, capacidad_actual: c.capacidad_actual + 1 } : c
      ));
    } else {
      setMensaje({ tipo: "error", texto: data.error || "Error al reservar" });
    }

    setReservando(null);
    setTimeout(() => setMensaje(null), 5000);
  };

  const handleCancelar = async (claseId: string) => {
    if (!confirm("¿Cancelar tu reserva para esta clase?")) return;
    setReservando(claseId);

    const { data: reserva } = await supabase
      .from("reservas")
      .select("id")
      .eq("clase_id", claseId)
      .eq("cliente_id", userId)
      .eq("estado", "confirmada")
      .single();

    if (reserva) {
      await fetch(`/api/reservas/${reserva.id}`, { method: "DELETE" });
      setMisReservas((prev) => {
        const next = new Set(prev);
        next.delete(claseId);
        return next;
      });
      setClases((prev) => prev.map((c) =>
        c.id === claseId ? { ...c, capacidad_actual: Math.max(0, c.capacidad_actual - 1) } : c
      ));
      setMensaje({ tipo: "ok", texto: "Reserva cancelada correctamente." });
    }

    setReservando(null);
    setTimeout(() => setMensaje(null), 4000);
  };

  const clasesFiltradas = filtroActividad
    ? clases.filter((c) => c.actividad_nombre === filtroActividad)
    : clases;

  // Agrupar por fecha
  const clasesPorFecha = clasesFiltradas.reduce((acc: Record<string, ClaseDetalle[]>, clase) => {
    if (!acc[clase.fecha]) acc[clase.fecha] = [];
    acc[clase.fecha].push(clase);
    return acc;
  }, {});

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto animate-fade-in">
      <div className="mb-5">
        <h1 className="text-2xl font-black text-gray-900">Reservar Clase</h1>
        <p className="text-gray-500 text-sm">Próximas clases disponibles</p>
      </div>

      {/* Mensaje */}
      {mensaje && (
        <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-medium ${
          mensaje.tipo === "ok" ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"
        }`}>
          {mensaje.texto}
        </div>
      )}

      {/* Filtro actividad */}
      <div className="mb-4 flex flex-wrap gap-2">
        <button
          onClick={() => setFiltroActividad("")}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
            filtroActividad === "" ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          Todas
        </button>
        {actividades.map((act) => (
          <button
            key={act}
            onClick={() => setFiltroActividad(act === filtroActividad ? "" : act)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
              filtroActividad === act ? "bg-red-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {act}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center h-40 items-center">
          <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : Object.keys(clasesPorFecha).length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center text-gray-400 border border-gray-100">
          <div className="text-4xl mb-2">🏋️</div>
          <p>No hay clases disponibles</p>
        </div>
      ) : (
        Object.entries(clasesPorFecha).map(([fecha, clasesDelDia]) => (
          <div key={fecha} className="mb-5">
            <h2 className="text-xs font-black text-gray-500 uppercase tracking-wider mb-2">
              {formatFecha(fecha)}
            </h2>
            <div className="space-y-3">
              {clasesDelDia.map((clase) => {
                const yaReservado = misReservas.has(clase.id);
                const sinLugares = clase.capacidad_actual >= clase.capacidad_max && !yaReservado;
                const cargando = reservando === clase.id;

                return (
                  <div
                    key={clase.id}
                    className={`bg-white rounded-2xl border-2 overflow-hidden shadow-sm transition-all ${
                      yaReservado ? "border-green-300" : sinLugares ? "border-gray-100 opacity-70" : "border-gray-100 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex">
                      <div className="w-1.5" style={{ backgroundColor: clase.actividad_color }}></div>
                      <div className="flex-1 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-black text-gray-900">{clase.actividad_nombre}</h3>
                              {yaReservado && (
                                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">✓ Reservado</span>
                              )}
                              {sinLugares && (
                                <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-bold">Completo</span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600">
                              🕐 {formatHora(clase.hora_inicio)} - {formatHora(clase.hora_fin)}
                            </p>
                            <p className="text-sm text-gray-500">
                              {clase.profesor_nombre ? `👤 ${clase.profesor_nombre} ${clase.profesor_apellido}` : ""}
                              {clase.sala ? ` • 📍 ${clase.sala}` : ""}
                            </p>
                          </div>

                          <div className="flex flex-col items-end gap-2">
                            <div className="text-right">
                              <p className={`text-sm font-bold ${clase.lugares_disponibles <= 2 ? "text-red-600" : "text-gray-600"}`}>
                                {clase.lugares_disponibles} lugares
                              </p>
                              <p className="text-xs text-gray-400">{clase.capacidad_actual}/{clase.capacidad_max}</p>
                            </div>

                            {yaReservado ? (
                              <button
                                onClick={() => handleCancelar(clase.id)}
                                disabled={cargando}
                                className="px-3 py-1.5 text-xs font-bold text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-60"
                              >
                                Cancelar
                              </button>
                            ) : (
                              <button
                                onClick={() => handleReservar(clase)}
                                disabled={sinLugares || cargando}
                                className="px-4 py-2 text-xs font-black text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                style={{
                                  background: sinLugares ? "#9CA3AF" : `linear-gradient(135deg, ${clase.actividad_color}, ${clase.actividad_color}dd)`,
                                }}
                              >
                                {cargando ? "..." : "RESERVAR"}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
