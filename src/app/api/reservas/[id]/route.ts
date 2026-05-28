import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { enviarCancelacion } from "@/lib/email";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
  try {
    const { id } = await params;
    const authHeader = req.headers.get("authorization");
    const token = authHeader?.replace("Bearer ", "");

    let userId: string | null = null;

    if (token) {
      const { data: { user } } = await supabase.auth.getUser(token);
      userId = user?.id ?? null;
    }

    // Obtener la reserva con datos para email
    const { data: reserva } = await supabase
      .from("reservas")
      .select(`
        *,
        cliente:profiles!reservas_cliente_id_fkey(nombre, apellido, email),
        clase:clases!reservas_clase_id_fkey(
          fecha, hora_inicio, hora_fin, sala,
          actividad:actividades(nombre),
          profesor:profiles!clases_profesor_id_fkey(nombre, apellido)
        )
      `)
      .eq("id", id)
      .single();

    if (!reserva) return NextResponse.json({ error: "Reserva no encontrada" }, { status: 404 });

    // Solo el dueño o admin puede cancelar
    if (userId && reserva.cliente_id !== userId) {
      const { data: profile } = await supabase.from("profiles").select("rol").eq("id", userId).single();
      if (profile?.rol !== "admin") return NextResponse.json({ error: "Sin permisos" }, { status: 403 });
    }

    // Cancelar
    await supabase.from("reservas").update({ estado: "cancelada" }).eq("id", id);

    // Email cancelación (sin bloquear)
    if (reserva.cliente) {
      enviarCancelacion({
        clienteNombre: `${reserva.cliente.nombre} ${reserva.cliente.apellido}`,
        clienteEmail: reserva.cliente.email,
        actividadNombre: reserva.clase?.actividad?.nombre || "",
        profesorNombre: reserva.clase?.profesor
          ? `${reserva.clase.profesor.nombre} ${reserva.clase.profesor.apellido}`
          : "A confirmar",
        fecha: reserva.clase?.fecha || "",
        horaInicio: reserva.clase?.hora_inicio?.slice(0, 5) || "",
        horaFin: reserva.clase?.hora_fin?.slice(0, 5) || "",
        sala: reserva.clase?.sala,
      }).catch(console.error);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
