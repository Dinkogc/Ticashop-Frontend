import React from "react";
import { load } from "../lib/store";

export default function Reports() {
  const productos = load("ticashop_products", []);
  const ingresos = load("ticashop_inventory", []);

  const reportes = productos.map((p) => {
    const totalIngresado = ingresos
      .filter((i) => i.productId === p.id)
      .reduce((sum, i) => sum + Number(i.cantidad || 0), 0);

    return {
      nombre: p.name,
      stock: p.stock || 0,
      totalIngresado,
    };
  });

  // Función para escapar texto en CSV (por si hay comas o saltos de línea)
  function escapeCsv(value) {
    if (value === null || value === undefined) return "";
    const str = String(value);
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  // Generar y descargar el CSV
  function downloadCSV() {
    if (reportes.length === 0) {
      alert("No hay datos para generar el reporte.");
      return;
    }

    const headers = ["Producto", "Stock actual", "Ingresado total"];

    const lines = [
      headers.join(","), // encabezado
      ...reportes.map((r) =>
        [
          escapeCsv(r.nombre),
          escapeCsv(r.stock),
          escapeCsv(r.totalIngresado),
        ].join(",")
      ),
    ];

    const csvContent = lines.join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "reporte_inventario.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="page-header">
        <h2>📊 Reportes de Inventario</h2>
        {reportes.length > 0 && (
          <button className="btn-primary" onClick={downloadCSV}>
            Descargar CSV
          </button>
        )}
      </div>

      {reportes.length === 0 ? (
        <div className="empty-message">No hay datos disponibles</div>
      ) : (
        <div className="report-container">
          <table className="report-table improved">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Stock actual</th>
                <th>Ingresado (total)</th>
              </tr>
            </thead>
            <tbody>
              {reportes.map((r, i) => (
                <tr key={i}>
                  <td>{r.nombre}</td>
                  <td>{r.stock}</td>
                  <td>{r.totalIngresado}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}