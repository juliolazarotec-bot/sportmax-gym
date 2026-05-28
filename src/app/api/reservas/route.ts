import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { enviarConfirmacionReserva } from "@/lib/email";

export async function POST(req: NextRequest) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
  try {
    const authHeader = req.headers.get("authorization");
    const token = authHeader?.replace("Bearer ", "");

    if (!token) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

    const { clase_id } = await req.json();
    if (!clase_id) return NextResponse.json({ error: "clase_id requerido" }, { status: 400 });

    // Verificar que la clase existe y tiene lugar
    const { data: clase, error: claseError } = await supabase
      .from("clases_detalle")
      .select("*")
      .eq("id", clase_id)
      .eq("estado", "activa")
      .single();

    if (claseError || !clase) return NextResponse.json({ error: "Clase no encontrada" }, { status: 404 });
    if (clase.capacidad_actual >= clase.capacidad_max) return NextResponse.json({ error: "La clase está completa" }, { status: 409 });

    // Verificar que no tiene ya una reserva
    const { data: existente } = await supabase
      .from("reservas")
      .select("id")
      .eq("clase_id", clase_id)
      .eq("cliente_id", user.id)
      .eq("estado", "confirmada")
      .single();

    if (existente) return NextResponse.json({ error: "Ya tenés una reserva para esta clase" }, { status: 409 });

    // Crear reserva
    const { data: reserva, error: reservaError } = await supabase
      .from("reservas")
      .insert({ clase_id, cliente_id: user.id, estado: "confirmada" })
      .select()
      .single();

    if (reservaError) return NextResponse.json({ error: reservaError.message }, { status: 500 });

    // Obtener datos del cliente para el email
    const { data: cliente } = await supabase
      .from("profiles")
      .select("nombre, apellido, email")
      .eq("id", user.id)
      .single();

    // Enviar email de confirmación (sin bloquear)
    if (cliente) {
      enviarConfirmacionReserva({
        clienteNombre: `${cliente.nombre} ${cliente.apellido}`,
        clienteEmail: cliente.email,
        actividadNombre: clase.actividad_nombre,
        profesorNombre: clase.profesor_nombre
          ? `${clase.profesor_nombre} ${clase.profesor_apellido}`
          : "A confirmar",
        fecha: clase.fecha,
        horaInicio: clase.hora_inicio.slice(0, 5),
        horaFin: clase.hora_fin.slice(0, 5),
        sala: clase.sala,
      }).catch(console.error);
    }

    return NextResponse.json({ reserva, ok: true });
  } catch (error) {
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
