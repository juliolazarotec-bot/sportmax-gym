"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { formatFechaCorta, formatHora } from "@/lib/utils";

interface Stats {
  totalClases: number;
  totalReservas: number;
  totalClientes: number;
  clasesHoy: number;
}

interface ClaseHoy {
  id: string;
  actividad_nombre: string;
  actividad_color: string;
  hora_inicio: string;
  hora_fin: string;
  capacidad_actual: number;
  capacidad_max: number;
  profesor_nombre: string;
  profesor_apellido: string;
  sala: string;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({ totalClases: 0, totalReservas: 0, totalClientes: 0, clasesHoy: 0 });
  const [clasesHoy, setClasesHoy] = useState<ClaseHoy[]>([]);
  const [loading, setLoading] = useState(true);

  const hoy = new Date().toISOString().split("T")[0];

  useEffect(() => {
    const load = async () => {
      const [
        { count: totalClases },
        { count: totalReservas },
        { count: totalClientes },
        { data: clasesDeHoy },
      ] = await Promise.all([
        supabase.from("clases").select("*", { count: "exact", head: true }).eq("estado", "activa"),
        supabase.from("reservas").select("*", { count: "exact", head: true }).eq("estado", "confirmada"),
        supabase.from("profiles").select("*", { count: "exact", head: true }).eq("rol", "cliente"),
        supabase.from("clases_detalle").select("*").eq("fecha", hoy).eq("estado", "activa").order("hora_inicio"),
      ]);

      setStats({
        totalClases: totalClases || 0,
        totalReservas: totalReservas || 0,
        totalClientes: totalClientes || 0,
        clasesHoy: clasesDeHoy?.length || 0,
      });
      setClasesHoy(clasesDeHoy as ClaseHoy[] || []);
      setLoading(false);
    };
    load();
  }, [hoy]);

  const statCards = [
    { label: "Clases activas", value: stats.totalClases, icon: "📅", color: "bg-blue-50 border-blue-200 text-blue-700" },
    { label: "Reservas confirmadas", value: stats.totalReservas, icon: "✅", color: "bg-green-50 border-green-200 text-green-700" },
    { label: "Clientes registrados", value: stats.totalClientes, icon: "👥", color: "bg-purple-50 border-purple-200 text-purple-700" },
    { label: "Clases hoy", value: stats.clasesHoy, icon: "🏋️", color: "bg-red-50 border-red-200 text-red-700" },
  ];

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm">{new Date().toLocaleDateString("es-AR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {statCards.map((s) => (
          <div key={s.label} className={`rounded-xl border-2 p-4 ${s.color}`}>
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className="text-3xl font-black">{s.value}</div>
            <div className="text-xs font-medium mt-1 opacity-80">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Clases de hoy */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-bold text-gray-900">Clases de Hoy</h2>
          <a href="/admin/clases" className="text-xs text-red-600 font-semibold hover:underline">Ver todas →</a>
        </div>

        {clasesHoy.length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            <div className="text-4xl mb-2">📅</div>
            <p>No hay clases programadas para hoy</p>
            <a href="/admin/clases" className="mt-3 inline-block text-sm text-red-600 font-semibold hover:underline">+ Crear clase</a>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {clasesHoy.map((clase) => (
              <div key={clase.id} className="px-5 py-4 flex items-center gap-4 hover:bg-gray-50 transition-colors">
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: clase.actividad_color }}
                ></div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900">{clase.actividad_nombre}</p>
                  <p className="text-xs text-gray-500">
                    Prof. {clase.profesor_nombre} {clase.profesor_apellido}
                    {clase.sala ? ` • ${clase.sala}` : ""}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900">{formatHora(clase.hora_inicio)} - {formatHora(clase.hora_fin)}</p>
                  <p className="text-xs text-gray-500">
                    {clase.capacidad_actual}/{clase.capacidad_max} alumnos
                  </p>
                </div>
                <div className="w-16">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all"
                      style={{
                        width: `${(clase.capacidad_actual / clase.capacidad_max) * 100}%`,
                        backgroundColor: clase.capacidad_actual >= clase.capacidad_max ? "#DC2626" : "#10B981",
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
        {[
          { href: "/admin/clases", label: "Nueva Clase", icon: "➕", color: "bg-red-600 hover:bg-red-700" },
          { href: "/admin/actividades", label: "Actividades", icon: "🏋️", color: "bg-gray-800 hover:bg-gray-900" },
          { href: "/admin/profesores", label: "Profesores", icon: "👤", color: "bg-gray-800 hover:bg-gray-900" },
          { href: "/admin/reservas", label: "Reservas", icon: "📋", color: "bg-gray-800 hover:bg-gray-900" },
        ].map((action) => (
          <a
            key={action.href}
            href={action.href}
            className={`${action.color} text-white rounded-xl p-4 text-center transition-colors`}
          >
            <div className="text-2xl mb-1">{action.icon}</div>
            <div className="text-xs font-bold">{action.label}</div>
          </a>
        ))}
      </div>
    </div>
  );
}
