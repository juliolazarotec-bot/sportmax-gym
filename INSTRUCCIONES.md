# SPORT MAX GYM - Instrucciones de Configuración

## 1. Configurar Supabase

1. Ir a https://supabase.com y crear una cuenta gratuita
2. Crear un nuevo proyecto llamado "sportmax"
3. Ir a **SQL Editor** y ejecutar todo el contenido de `database.sql`
4. Ir a **Settings → API** y copiar:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon / public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`

## 2. Configurar Resend (emails)

1. Ir a https://resend.com y crear cuenta gratuita (3,000 emails/mes gratis)
2. Crear una API Key
3. Copiar la key → `RESEND_API_KEY`
4. Opcional: agregar tu dominio para que los emails salgan de @sportmax.com

## 3. Variables de entorno

```bash
# Copiar el archivo de ejemplo
cp .env.local.example .env.local

# Completar con tus valores reales
```

## 4. Instalar y correr

```bash
npm install
npm run dev
```

Abrir http://localhost:3000

## 5. Primer acceso

1. Registrarse con cualquier email
2. En Supabase → Table Editor → profiles → editar tu usuario y cambiar `rol` a `admin`
3. Volver a hacer login → vas al panel de admin

## 6. Deploy en Vercel (gratis)

1. Subir el proyecto a GitHub
2. Ir a https://vercel.com → Import project
3. Agregar las variables de entorno en Vercel Settings
4. Deploy!

Los cron jobs de recordatorios se activan automáticamente en Vercel.

## Roles del sistema

| Rol | Acceso |
|-----|--------|
| **admin** | Todo: crear clases, ver reservas, gestionar profesores |
| **profesor** | Ver sus clases, ver lista de alumnos, exportar Excel |
| **cliente** | Reservar clases, ver sus reservas, cancelar |

## Flujo de notificaciones

1. Cliente reserva → **email de confirmación inmediato**
2. 6 horas antes → **email recordatorio** (cron job automático)
3. 3 horas antes → **email recordatorio** (cron job automático)
4. Si cancela → **email de cancelación inmediato**
