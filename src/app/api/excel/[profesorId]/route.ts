import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { generarExcelProfesor } from "@/lib/excel";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ profesorId: string }> }
) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
  try {
    const { profesorId } = await params;

    // Obtener datos del profesor
    const { data: profesor } = await supabase
      .from("profiles")
      .select("nombre, apellido")
      .eq("id", profesorId)
      .single();

    if (!profesor) return NextResponse.json({ error: "Profesor no encontrado" }, { status: 404 });

    // Obtener reservas de sus clases
    const { data: reservas } = await supabase
      .from("reservas")
      .select(`
        estado,
        cliente:profiles!reservas_cliente_id_fkey(nombre, apellido, email, telefono),
        clase:clases!reservas_clase_id_fkey(
          fecha, hora_inicio, hora_fin, sala,
          actividad:actividades(nombre)
        )
      `)
      .eq("clase.profesor_id", profesorId)
      .neq("estado", "cancelada")
      .order("created_at");

    const filas = (reservas || []).map((r: any) => ({
      fecha: r.clase?.fecha || "",
      hora_inicio: r.clase?.hora_inicio || "",
      hora_fin: r.clase?.hora_fin || "",
      actividad: r.clase?.actividad?.nombre || "",
      sala: r.clase?.sala,
      cliente_nombre: r.cliente?.nombre || "",
      cliente_apellido: r.cliente?.apellido || "",
      cliente_email: r.cliente?.email || "",
      cliente_telefono: r.cliente?.telefono,
      estado: r.estado,
    }));

    const buffer = await generarExcelProfesor(
      `${profesor.nombre} ${profesor.apellido}`,
      filas
    );

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="sportmax-${profesor.apellido.toLowerCase()}-${new Date().toISOString().split("T")[0]}.xlsx"`,
      },
    });
  } catch (error) {
    return NextResponse.json({ error: "Error generando Excel" }, { status: 500 });
  }
}
