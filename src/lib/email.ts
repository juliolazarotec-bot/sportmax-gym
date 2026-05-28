import { Resend } from "resend";

const getResend = () => new Resend(process.env.RESEND_API_KEY);

const FROM_EMAIL = "SportMax <noreply@sportmax.com>";
const GYM_NAME = "Sport Max";

interface ReservaEmailData {
  clienteNombre: string;
  clienteEmail: string;
  actividadNombre: string;
  profesorNombre: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  sala?: string;
}

export async function enviarConfirmacionReserva(data: ReservaEmailData) {
  const fechaFormateada = new Date(data.fecha + "T00:00:00").toLocaleDateString(
    "es-AR",
    { weekday: "long", year: "numeric", month: "long", day: "numeric" }
  );

  await getResend().emails.send({
    from: FROM_EMAIL,
    to: data.clienteEmail,
    subject: `✅ Reserva confirmada - ${data.actividadNombre} | ${GYM_NAME}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 20px;">
        <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">

          <!-- Header -->
          <div style="background: linear-gradient(135deg, #DC2626, #991B1B); padding: 32px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 900; letter-spacing: 2px;">SPORT MAX</h1>
            <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 14px;">Tu reserva está confirmada</p>
          </div>

          <!-- Body -->
          <div style="padding: 32px;">
            <p style="font-size: 18px; color: #111;">Hola, <strong>${data.clienteNombre}</strong> 👋</p>
            <p style="color: #555; font-size: 16px;">Tu reserva fue confirmada exitosamente. Aquí están los detalles:</p>

            <!-- Detalles -->
            <div style="background: #FEF2F2; border-left: 4px solid #DC2626; border-radius: 8px; padding: 20px; margin: 24px 0;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; color: #666; font-size: 14px;">🏋️ Actividad</td>
                  <td style="padding: 8px 0; font-weight: bold; font-size: 15px; color: #111;">${data.actividadNombre}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #666; font-size: 14px;">👤 Profesor/a</td>
                  <td style="padding: 8px 0; font-weight: bold; font-size: 15px; color: #111;">${data.profesorNombre}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #666; font-size: 14px;">📅 Fecha</td>
                  <td style="padding: 8px 0; font-weight: bold; font-size: 15px; color: #111;">${fechaFormateada}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #666; font-size: 14px;">🕐 Horario</td>
                  <td style="padding: 8px 0; font-weight: bold; font-size: 15px; color: #111;">${data.horaInicio} - ${data.horaFin} hs</td>
                </tr>
                ${data.sala ? `<tr>
                  <td style="padding: 8px 0; color: #666; font-size: 14px;">📍 Sala</td>
                  <td style="padding: 8px 0; font-weight: bold; font-size: 15px; color: #111;">${data.sala}</td>
                </tr>` : ""}
              </table>
            </div>

            <div style="background: #FEF9C3; border-radius: 8px; padding: 16px; margin: 16px 0;">
              <p style="margin: 0; color: #854D0E; font-size: 14px;">
                ⏰ <strong>Recordá:</strong> Recibirás recordatorios automáticos 6 horas y 3 horas antes de tu clase.
              </p>
            </div>

            <p style="color: #555; font-size: 14px;">Si necesitás cancelar tu reserva, podés hacerlo desde la app hasta 2 horas antes de la clase.</p>
          </div>

          <!-- Footer -->
          <div style="background: #111; padding: 20px; text-align: center;">
            <p style="color: #666; font-size: 12px; margin: 0;">Sport Max Gym • Tu mejor versión empieza aquí</p>
          </div>
        </div>
      </body>
      </html>
    `,
  });
}

export async function enviarRecordatorio(
  data: ReservaEmailData,
  horasAntes: 6 | 3
) {
  const fechaFormateada = new Date(data.fecha + "T00:00:00").toLocaleDateString(
    "es-AR",
    { weekday: "long", day: "numeric", month: "long" }
  );

  await getResend().emails.send({
    from: FROM_EMAIL,
    to: data.clienteEmail,
    subject: `⏰ Recordatorio: Tu clase empieza en ${horasAntes} horas | ${GYM_NAME}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 20px;">
        <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">

          <div style="background: linear-gradient(135deg, #F59E0B, #D97706); padding: 32px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 900; letter-spacing: 2px;">SPORT MAX</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 8px 0 0; font-size: 16px;">⏰ Tu clase empieza en <strong>${horasAntes} horas</strong></p>
          </div>

          <div style="padding: 32px;">
            <p style="font-size: 18px; color: #111;">Hola, <strong>${data.clienteNombre}</strong>!</p>
            <p style="color: #555;">Este es tu recordatorio de clase:</p>

            <div style="background: #FFFBEB; border-left: 4px solid #F59E0B; border-radius: 8px; padding: 20px; margin: 24px 0;">
              <p style="margin: 0 0 8px; font-size: 20px; font-weight: bold; color: #111;">${data.actividadNombre}</p>
              <p style="margin: 4px 0; color: #666;">👤 ${data.profesorNombre}</p>
              <p style="margin: 4px 0; color: #666;">📅 ${fechaFormateada}</p>
              <p style="margin: 4px 0; color: #666;">🕐 ${data.horaInicio} - ${data.horaFin} hs</p>
              ${data.sala ? `<p style="margin: 4px 0; color: #666;">📍 ${data.sala}</p>` : ""}
            </div>

            <p style="color: #555; font-size: 14px; text-align: center; margin-top: 24px;">
              ¡Vení preparado/a y con energía! 💪
            </p>
          </div>

          <div style="background: #111; padding: 20px; text-align: center;">
            <p style="color: #666; font-size: 12px; margin: 0;">Sport Max Gym • Tu mejor versión empieza aquí</p>
          </div>
        </div>
      </body>
      </html>
    `,
  });
}

export async function enviarCancelacion(data: ReservaEmailData) {
  await getResend().emails.send({
    from: FROM_EMAIL,
    to: data.clienteEmail,
    subject: `❌ Reserva cancelada - ${data.actividadNombre} | ${GYM_NAME}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 20px;">
        <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden;">
          <div style="background: #374151; padding: 32px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 900;">SPORT MAX</h1>
            <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0;">Reserva cancelada</p>
          </div>
          <div style="padding: 32px;">
            <p style="color: #555;">Hola <strong>${data.clienteNombre}</strong>, tu reserva para <strong>${data.actividadNombre}</strong> del ${new Date(data.fecha + "T00:00:00").toLocaleDateString("es-AR", { day: "numeric", month: "long" })} a las ${data.horaInicio} hs fue cancelada.</p>
            <p style="color: #555;">Podés reservar otra clase cuando quieras desde la app. ¡Te esperamos!</p>
          </div>
          <div style="background: #111; padding: 20px; text-align: center;">
            <p style="color: #666; font-size: 12px; margin: 0;">Sport Max Gym</p>
          </div>
        </div>
      </body>
      </html>
    `,
  });
}
