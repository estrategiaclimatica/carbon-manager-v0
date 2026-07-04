// Utilidad genérica para exportar arreglos de objetos a un archivo CSV
// descargable en el navegador, sin dependencias externas.

function escaparValor(valor) {
  if (valor === null || valor === undefined) return '';
  const texto = String(valor);
  if (texto.includes(',') || texto.includes('"') || texto.includes('\n')) {
    return `"${texto.replace(/"/g, '""')}"`;
  }
  return texto;
}

export function exportarCsv(nombreArchivo, filas, columnas) {
  // columnas: [{ key: 'nombre', label: 'Nombre' }, ...]
  const encabezado = columnas.map((c) => escaparValor(c.label)).join(',');
  const cuerpo = filas
    .map((fila) => columnas.map((c) => escaparValor(fila[c.key])).join(','))
    .join('\n');

  const contenido = `${encabezado}\n${cuerpo}`;
  const blob = new Blob(['\uFEFF' + contenido], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = nombreArchivo.endsWith('.csv') ? nombreArchivo : `${nombreArchivo}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
