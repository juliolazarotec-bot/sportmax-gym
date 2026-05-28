import ExcelJS from "exceljs";

interface ReservaExcel {
  fecha: string;
  hora_inicio: string;
  hora_fin: string;
  actividad: string;
  sala?: string;
  cliente_nombre: string;
  cliente_apellido: string;
  cliente_email: string;
  cliente_telefono?: string;
  estado: string;
}

export async function generarExcelProfesor(
  nombreProfesor: string,
  reservas: ReservaExcel[]
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Sport Max Gym";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Mis Clases", {
    pageSetup: { paperSize: 9, orientation: "landscape" },
  });

  // Título
  sheet.mergeCells("A1:H1");
  const titleCell = sheet.getCell("A1");
  titleCell.value = `SPORT MAX - Reservas de ${nombreProfesor}`;
  titleCell.font = { bold: true, size: 16, color: { argb: "FFFFFFFF" } };
  titleCell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFDC2626" },
  };
  titleCell.alignment = { horizontal: "center", vertical: "middle" };
  sheet.getRow(1).height = 40;

  // Fecha generación
  sheet.mergeCells("A2:H2");
  const dateCell = sheet.getCell("A2");
  dateCell.value = `Generado: ${new Date().toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}`;
  dateCell.font = { italic: true, size: 11, color: { argb: "FF666666" } };
  dateCell.alignment = { horizontal: "center" };
  sheet.getRow(2).height = 20;

  // Encabezados
  const headers = [
    "Fecha",
    "Hora",
    "Actividad",
    "Sala",
    "Nombre",
    "Apellido",
    "Email",
    "Teléfono",
    "Estado",
  ];

  const headerRow = sheet.addRow(headers);
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 12 };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF1F2937" },
    };
    cell.alignment = { horizontal: "center", vertical: "middle" };
    cell.border = {
      bottom: { style: "thin", color: { argb: "FFDC2626" } },
    };
  });
  headerRow.height = 30;

  // Datos
  reservas.forEach((r, idx) => {
    const row = sheet.addRow([
      new Date(r.fecha + "T00:00:00").toLocaleDateString("es-AR"),
      `${r.hora_inicio.slice(0, 5)} - ${r.hora_fin.slice(0, 5)}`,
      r.actividad,
      r.sala || "-",
      r.cliente_nombre,
      r.cliente_apellido,
      r.cliente_email,
      r.cliente_telefono || "-",
      r.estado.toUpperCase(),
    ]);

    const bgColor = idx % 2 === 0 ? "FFFAFAFA" : "FFFFFFFF";
    row.eachCell((cell) => {
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: bgColor },
      };
      cell.font = { size: 11 };
      cell.alignment = { vertical: "middle" };
    });

    // Color estado
    const estadoCell = row.getCell(9);
    if (r.estado === "confirmada") {
      estadoCell.font = { color: { argb: "FF059669" }, bold: true, size: 11 };
    } else if (r.estado === "cancelada") {
      estadoCell.font = { color: { argb: "FFDC2626" }, bold: true, size: 11 };
    }

    row.height = 22;
  });

  // Anchos de columna
  sheet.columns = [
    { width: 14 },
    { width: 18 },
    { width: 16 },
    { width: 12 },
    { width: 16 },
    { width: 16 },
    { width: 28 },
    { width: 16 },
    { width: 14 },
  ];

  // Total
  sheet.addRow([]);
  const totalRow = sheet.addRow([
    `Total reservas: ${reservas.filter((r) => r.estado === "confirmada").length}`,
  ]);
  totalRow.getCell(1).font = { bold: true, size: 12 };

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
