-- ============================================
-- SPORT MAX GYM - Schema Supabase
-- Ejecutar en Supabase SQL Editor
-- ============================================

-- Habilitar extensiones
create extension if not exists "uuid-ossp";

-- ============================================
-- TABLA: profiles (extiende auth.users)
-- ============================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  nombre text not null,
  apellido text not null,
  telefono text,
  rol text not null default 'cliente' check (rol in ('admin', 'profesor', 'cliente')),
  avatar_url text,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Usuarios ven su propio perfil" on public.profiles
  for select using (auth.uid() = id);

create policy "Admin ve todos los perfiles" on public.profiles
  for select using (
    exists (select 1 from public.profiles where id = auth.uid() and rol = 'admin')
  );

create policy "Usuarios actualizan su perfil" on public.profiles
  for update using (auth.uid() = id);

create policy "Insert propio perfil" on public.profiles
  for insert with check (auth.uid() = id);

-- Trigger: crear perfil al registrarse
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, nombre, apellido, rol)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'nombre', 'Usuario'),
    coalesce(new.raw_user_meta_data->>'apellido', ''),
    coalesce(new.raw_user_meta_data->>'rol', 'cliente')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================
-- TABLA: actividades
-- ============================================
create table public.actividades (
  id uuid default uuid_generate_v4() primary key,
  nombre text not null,
  descripcion text,
  color text not null default '#DC2626',
  icono text not null default 'dumbbell',
  activa boolean default true,
  created_at timestamptz default now()
);

alter table public.actividades enable row level security;

create policy "Todos ven actividades" on public.actividades
  for select using (true);

create policy "Solo admin modifica actividades" on public.actividades
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and rol = 'admin')
  );

-- Insertar actividades iniciales
insert into public.actividades (nombre, descripcion, color, icono) values
  ('Boxeo',          'Técnica y sparring para todos los niveles',          '#DC2626', '🥊'),
  ('Kickboxing',     'Boxeo con patadas, cardio y defensa personal',       '#B91C1C', '🦵'),
  ('Natación libre', 'Pileta cubierta, nado libre por carriles',           '#3B82F6', '🏊'),
  ('Aquagym',        'Gimnasia aeróbica en el agua, bajo impacto',         '#0EA5E9', '💧'),
  ('CrossFit',       'Entrenamiento funcional de alta intensidad',         '#F59E0B', '⚡'),
  ('Powerlifting',   'Sentadilla, press de banca y peso muerto',           '#7C3AED', '🏋️'),
  ('Weightlifting',  'Halterofilia olímpica: arranque y dos tiempos',      '#6D28D9', '🏅'),
  ('Calistenia',     'Fuerza con peso corporal, anillas y barras',         '#16A34A', '💪'),
  ('Zumba',          'Baile latino y fitness, para todas las edades',      '#F97316', '💃');

-- ============================================
-- TABLA: clases
-- ============================================
create table public.clases (
  id uuid default uuid_generate_v4() primary key,
  actividad_id uuid references public.actividades(id) on delete cascade not null,
  profesor_id uuid references public.profiles(id) on delete set null,
  fecha date not null,
  hora_inicio time not null,
  hora_fin time not null,
  capacidad_max integer not null default 15,
  capacidad_actual integer not null default 0,
  estado text not null default 'activa' check (estado in ('activa', 'cancelada', 'completada')),
  sala text,
  notas text,
  created_at timestamptz default now()
);

alter table public.clases enable row level security;

create policy "Todos ven clases activas" on public.clases
  for select using (estado = 'activa');

create policy "Admin y profesor ven todas las clases" on public.clases
  for select using (
    exists (select 1 from public.profiles where id = auth.uid() and rol in ('admin', 'profesor'))
  );

create policy "Solo admin modifica clases" on public.clases
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and rol = 'admin')
  );

-- ============================================
-- TABLA: reservas
-- ============================================
create table public.reservas (
  id uuid default uuid_generate_v4() primary key,
  clase_id uuid references public.clases(id) on delete cascade not null,
  cliente_id uuid references public.profiles(id) on delete cascade not null,
  estado text not null default 'confirmada' check (estado in ('confirmada', 'cancelada', 'presente')),
  notificacion_6h boolean default false,
  notificacion_3h boolean default false,
  created_at timestamptz default now(),
  unique(clase_id, cliente_id)
);

alter table public.reservas enable row level security;

create policy "Clientes ven sus reservas" on public.reservas
  for select using (auth.uid() = cliente_id);

create policy "Admin y profesor ven todas las reservas" on public.reservas
  for select using (
    exists (select 1 from public.profiles where id = auth.uid() and rol in ('admin', 'profesor'))
  );

create policy "Clientes crean sus reservas" on public.reservas
  for insert with check (auth.uid() = cliente_id);

create policy "Clientes cancelan sus reservas" on public.reservas
  for update using (auth.uid() = cliente_id);

create policy "Admin modifica todas las reservas" on public.reservas
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and rol = 'admin')
  );

-- Trigger: actualizar capacidad al reservar/cancelar
create or replace function public.actualizar_capacidad()
returns trigger as $$
begin
  if TG_OP = 'INSERT' then
    update public.clases set capacidad_actual = capacidad_actual + 1 where id = NEW.clase_id;
  elsif TG_OP = 'UPDATE' and NEW.estado = 'cancelada' and OLD.estado = 'confirmada' then
    update public.clases set capacidad_actual = capacidad_actual - 1 where id = NEW.clase_id;
  end if;
  return NEW;
end;
$$ language plpgsql security definer;

create trigger on_reserva_change
  after insert or update on public.reservas
  for each row execute procedure public.actualizar_capacidad();

-- ============================================
-- VISTA: clases_detalle (join util)
-- ============================================
create or replace view public.clases_detalle as
select
  c.id,
  c.fecha,
  c.hora_inicio,
  c.hora_fin,
  c.capacidad_max,
  c.capacidad_actual,
  c.estado,
  c.sala,
  c.notas,
  a.id as actividad_id,
  a.nombre as actividad_nombre,
  a.color as actividad_color,
  a.icono as actividad_icono,
  p.id as profesor_id,
  p.nombre as profesor_nombre,
  p.apellido as profesor_apellido,
  (c.capacidad_max - c.capacidad_actual) as lugares_disponibles
from public.clases c
join public.actividades a on a.id = c.actividad_id
left join public.profiles p on p.id = c.profesor_id;
