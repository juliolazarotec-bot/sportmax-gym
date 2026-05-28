import { createClient, SupabaseClient } from "@supabase/supabase-js";

let _supabase: SupabaseClient | null = null;

export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    if (!_supabase) {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (!url || !key) throw new Error("Supabase env vars missing. Configurá .env.local");
      _supabase = createClient(url, key);
    }
    return (_supabase as any)[prop];
  },
});

export type Rol = "admin" | "profesor" | "cliente";

export interface Profile {
  id: string;
  email: string;
  nombre: string;
  apellido: string;
  telefono?: string;
  rol: Rol;
  avatar_url?: string;
  created_at: string;
}

export interface Actividad {
  id: string;
  nombre: string;
  descripcion?: string;
  color: string;
  icono: string;
  activa: boolean;
}

export interface Clase {
  id: string;
  actividad_id: string;
  profesor_id?: string;
  fecha: string;
  hora_inicio: string;
  hora_fin: string;
  capacidad_max: number;
  capacidad_actual: number;
  estado: "activa" | "cancelada" | "completada";
  sala?: string;
  notas?: string;
}

export interface ClaseDetalle extends Clase {
  actividad_nombre: string;
  actividad_color: string;
  actividad_icono: string;
  profesor_nombre?: string;
  profesor_apellido?: string;
  lugares_disponibles: number;
}

export interface Reserva {
  id: string;
  clase_id: string;
  cliente_id: string;
  estado: "confirmada" | "cancelada" | "presente";
  notificacion_6h: boolean;
  notificacion_3h: boolean;
  created_at: string;
}
