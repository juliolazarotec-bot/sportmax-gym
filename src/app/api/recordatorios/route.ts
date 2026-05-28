import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { enviarRecordatorio } from "@/lib/email";

// Vercel Cron Job llama a este endpoint cada hora
// vercel.json: { "crons": [{ "path": "/api/recordatorios", "schedule": "0 * * * *" }] }

export async function GET(req: NextRequest) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const ahora = new Date();
  const en6horas = new Date(ahora.getTime() + 6 * 60 * 60 * 1000);
  const en3horas = new Date(ahora.getTime() + 3 * 60 * 60 * 1000);

  const formatearFechaHora = (d: Date) => ({
    fecha: d.toISOString().split("T")[0],
    hora: d.toTimeString().slice(0, 5),
  });

  const rango6h = formatearFechaHora(en6horas);
  const rango3h = formatearFechaHora(en3horas);

  let enviados = 0;

  // Recordatorios de 6 horas
  const { data: reservas6h } = await supabase
    .from("reservas")
    .select(`
      id, cliente_id,
      cliente:profiles!reservas_cliente_id_fkey(nombre, apellido, email),
      clase:clases!reservas_clase_id_fkey(
        fecha, hora_inicio, hora_fin, sala,
        actividad:actividades(nombre),
        profesor:profiles!clases_profesor_id_fkey(nombre, apellido)
      )
    `)
    .eq("estado", "confirmada")
    .eq("notificacion_6h", false)
    .eq("clase.fecha", rango6h.fecha)
    .eq("clase.hora_inicio", rango6h.hora + ":00");

  for (const r of reservas6h || []) {
    const cliente = Array.isArray(r.cliente) ? r.cliente[0] : r.cliente as any;
    const clase = Array.isArray(r.clase) ? r.clase[0] : r.clase as any;
    if (!cliente || !clase) continue;
    try {
      await enviarRecordatorio(
        {
          clienteNombre: `${cliente.nombre} ${cliente.apellido}`,
          clienteEmail: cliente.email,
          actividadNombre: clase.actividad?.nombre || "",
          profesorNombre: clase.profesor
            ? `${clase.profesor.nombre} ${clase.profesor.apellido}`
            : "A confirmar",
          fecha: clase.fecha,
          horaInicio: clase.hora_inicio.slice(0, 5),
          horaFin: clase.hora_fin.slice(0, 5),
          sala: clase.sala,
        },
        6
      );
      await supabase.from("reservas").update({ notificacion_6h: true }).eq("id", r.id);
      enviados++;
    } catch (e) {
      console.error("Error recordatorio 6h:", e);
    }
  }

  // Recordatorios de 3 horas
  const { data: reservas3h } = await supabase
    .from("reservas")
    .select(`
      id, cliente_id,
      cliente:profiles!reservas_cliente_id_fkey(nombre, apellido, email),
      clase:clases!reservas_clase_id_fkey(
        fecha, hora_inicio, hora_fin, sala,
        actividad:actividades(nombre),
        profesor:profiles!clases_profesor_id_fkey(nombre, apellido)
      )
    `)
    .eq("estado", "confirmada")
    .eq("notificacion_3h", false)
    .eq("clase.fecha", rango3h.fecha)
    .eq("clase.hora_inicio", rango3h.hora + ":00");

  for (const r of reservas3h || []) {
    const cliente = Array.isArray(r.cliente) ? r.cliente[0] : r.cliente as any;
    const clase = Array.isArray(r.clase) ? r.clase[0] : r.clase as any;
    if (!cliente || !clase) continue;
    try {
      await enviarRecordatorio(
        {
          clienteNombre: `${cliente.nombre} ${cliente.apellido}`,
          clienteEmail: cliente.email,
          actividadNombre: clase.actividad?.nombre || "",
          profesorNombre: clase.profesor
            ? `${clase.profesor.nombre} ${clase.profesor.apellido}`
            : "A confirmar",
          fecha: clase.fecha,
          horaInicio: clase.hora_inicio.slice(0, 5),
          horaFin: clase.hora_fin.slice(0, 5),
          sala: clase.sala,
        },
        3
      );
      await supabase.from("reservas").update({ notificacion_3h: true }).eq("id", r.id);
      enviados++;
    } catch (e) {
      console.error("Error recordatorio 3h:", e);
    }
  }

  return NextResponse.json({ ok: true, enviados, timestamp: ahora.toISOString() });
}
