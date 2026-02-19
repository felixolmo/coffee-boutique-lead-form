import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { answers } = await req.json();

  let path = "Recomendación Personalizada";

  if (answers?.need === "Certificación de Barista") path = "Certificación de Barista";
  if (answers?.need === "Mesa de postres") path = "Mesa de Postres Signature";
  if (answers?.need === "Coffee break / pausa de café") path = "Coffee Break Ejecutivo";
  if (answers?.need === "Brunch para grupo") path = "Brunch para Grupo";
  if (answers?.need === "Almuerzo para grupo") path = "Almuerzo para Grupo";
  if (answers?.need === "Catering para un evento" && answers?.eventType === "Corporativo") path = "Almuerzo Corporativo";
  if (answers?.need === "Aún no estoy seguro(a)") path = "Recomendación Personalizada";

  if (path === "Certificación de Barista") {
    return NextResponse.json({
      path,
      summary: [
        "Gracias por tu interés en nuestra Certificación de Barista.",
        "Te compartiremos fechas disponibles, duración y detalles de inscripción.",
        "Un miembro del equipo te contactará para confirmar tu disponibilidad.",
      ],
    });
  }

  const summary: string[] = [
    `Necesidad: ${answers?.need || "N/A"}`,
    `Ocasión: ${answers?.eventType || "N/A"}`,
    `Personas: ${answers?.guests || "N/A"}`,
    `Servicio: ${answers?.service || "N/A"}`,
    `Preferencia: ${answers?.menu || "N/A"}`,
    `Presupuesto: ${answers?.budget || "N/A"}`,
  ];

  return NextResponse.json({ path, summary });
}
