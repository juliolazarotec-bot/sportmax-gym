"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { formatFechaCorta, formatHora } from "@/lib/utils";

export default function AdminReservas() {
  const [reservas, setReservas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState({ fecha: "", estado: "" });

  const cargar = async () => {
    let query = supabase
      .from("reservas")
      .select(`
        *,
        cliente:profiles!reservas_cliente_id_fkey(nombre, apellido, email, telefono),
        clase:clases!reservas_clase_id_fkey(
          fecha, hora_inicio, hora_fin, sala,
          actividad:actividades(nombre, color),
          profesor:profiles!clases_profesor_id_fkey(nombre, apellido)
        )
      `)
      .order("created_at", { ascending: false });

    if (filtro.estado) query = query.eq("estado", filtro.estado);

    const { data } = await query;
    let resultado = data || [];

    if (filtro.fecha) {
      resultado = resultado.filter((r: any) => r.clase?.fecha === filtro.fecha);
    }

    setReservas(resultado);
    setLoading(false);
  };

  useEffect(() => { cargar(); }, [filtro]);

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">Todas las Reservas</h1>
        <p className="text-gray-500 text-sm">Vista completa de reservas</p>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-3 mb-4">
        <input
          type="date"
          value={filtro.fecha}
          onChange={(e) => setFiltro({ ...filtro, fecha: e.target.value })}
          className="border-2 border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-red-500"
        />
        <select
          value={filtro.estado}
          onChange={(e) => setFiltro({ ...filtro, estado: e.target.value })}
          className="border-2 border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-red-500"
        >
          <option value="">Todos los estados</option>
          <option value="confirmada">Confirmadas</option>
          <option value="cancelada">Canceladas</option>
          <option value="presente">Presentes</option>
        </select>
        {(filtro.fecha || filtro.estado) && (
          <button onClick={() => setFiltro({ fecha: "", estado: "" })} className="text-xs text-red-600 hover:underline px-2">
            Limpiar filtros
          </button>
        )}
        <span className="text-sm text-gray-500 flex items-center">{reservas.length} reservas</span>
      </div>

      {loading ? (
        <div className="flex justify-center h-40 items-center">
          <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-4 py-3 font-bold text-gray-600">Cliente</th>
                  <th className="text-left px-4 py-3 font-bold text-gray-600">Actividad</th>
                  <th className="text-left px-4 py-3 font-bold text-gray-600">Profesor</th>
                  <th className="text-left px-4 py-3 font-bold text-gray-600">Fecha / Hora</th>
                  <th className="text-left px-4 py-3 font-bold text-gray-600">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {reservas.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">No hay reservas</td></tr>
                ) : reservas.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-semibold">{r.cliente?.nombre} {r.cliente?.apellido}</p>
                      <p className="text-xs text-gray-400">{r.cliente?.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: r.clase?.actividad?.color }}></div>
                        {r.clase?.actividad?.nombre}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {r.clase?.profesor ? `${r.clase.profesor.nombre} ${r.clase.profesor.apellido}` : "-"}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{formatFechaCorta(r.clase?.fecha)}</p>
                      <p className="text-xs text-gray-400">{formatHora(r.clase?.hora_inicio)} - {formatHora(r.clase?.hora_fin)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-bold ${
                        r.estado === "confirmada" ? "bg-green-100 text-green-700" :
                        r.estado === "cancelada" ? "bg-red-100 text-red-700" :
                        "bg-blue-100 text-blue-700"
                      }`}>
                        {r.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
