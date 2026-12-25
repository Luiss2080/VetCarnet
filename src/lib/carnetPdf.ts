/** Documento del carnet para imprimir o compartir en PDF (HU-01: «Ficha y carnet compartible»). */
import { estadoDosis, TEXTO_ESTADO } from './carnet';
import { textoEspecie, textoSexo, textoTipo } from './catalogo';
import { edad, fechaCorta, fechaLarga } from './fechas';
import { formatearPeso } from './format';

export type DatosCarnet = {
  clinica: { nombre: string; telefono: string; direccion: string };
  mascota: { nombre: string; especie: string; raza: string | null; sexo: string; nacimiento: string | null; peso: number | null; color: string | null; tutor: string; telefono: string | null };
  dosis: { nombre: string; tipo: string; fecha: string; proxima: string | null; lote: string | null; cumplida: number }[];
  hoy: string;
};

const escapar = (t: string | null | undefined) =>
  (t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function filas(dosis: DatosCarnet['dosis'], hoy: string): string {
  if (dosis.length === 0) return '<tr><td colspan="5" class="vacio">Sin registros</td></tr>';
  return dosis
    .map((d) => {
      const e = estadoDosis(d, hoy);
      return `<tr><td>${fechaCorta(d.fecha)}</td><td><b>${escapar(d.nombre)}</b><br><span class="tipo">${escapar(textoTipo(d.tipo))}</span></td><td>${escapar(d.lote) || '—'}</td><td>${d.cumplida ? '—' : fechaCorta(d.proxima)}</td><td><span class="estado ${e}">${TEXTO_ESTADO[e]}</span></td></tr>`;
    })
    .join('');
}

/** HTML del carnet para expo-print (es el formato que usa la impresión nativa, no una página aparte). */
export function htmlCarnet({ clinica, mascota, dosis, hoy }: DatosCarnet): string {
  const vacunas = dosis.filter((d) => d.tipo === 'vacuna');
  const otras = dosis.filter((d) => d.tipo !== 'vacuna');
  const dato = (e: string, v: string) => `<div class="dato"><span>${e}</span><b>${escapar(v)}</b></div>`;
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Carnet de ${escapar(mascota.nombre)}</title>
<style>
*{box-sizing:border-box}body{font-family:-apple-system,Roboto,Helvetica,Arial,sans-serif;color:#0F172A;margin:0;padding:28px}
.cabecera{background:linear-gradient(110deg,#164E63,#0891B2 60%,#06B6D4);color:#fff;border-radius:20px;padding:22px 26px;display:flex;justify-content:space-between;align-items:center}
.cabecera h1{margin:0;font-size:24px}.cabecera p{margin:4px 0 0;opacity:.9;font-size:13px}.marca{font-weight:900;font-size:20px}.marca i{font-style:normal;color:#CFFAFE}
.cinta{height:5px;border-radius:3px;background:#F97316;margin:10px 0 18px;width:120px}
.ficha{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;background:#F0F9FB;border-radius:16px;padding:14px 16px;margin-bottom:18px}
.dato span{display:block;font-size:10px;text-transform:uppercase;letter-spacing:.5px;color:#64748B;font-weight:700}.dato b{font-size:14px}
h2{font-size:16px;margin:18px 0 8px;border-left:4px solid #F97316;padding-left:8px}
table{width:100%;border-collapse:collapse;font-size:12.5px}th{background:#ECFEFF;color:#164E63;text-align:left;padding:8px;font-size:11px;text-transform:uppercase}
td{padding:8px;border-bottom:1px solid #E2E8F0;vertical-align:top}.tipo{color:#64748B;font-size:11px}.vacio{text-align:center;color:#64748B}
.estado{padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;background:#F1F5F9}.vencida{background:#FEE2E2;color:#B91C1C}.hoy,.pronto{background:#FEF3C7;color:#92400E}.al-dia{background:#D1FAE5;color:#047857}
.pie{margin-top:24px;font-size:11px;color:#64748B;display:flex;justify-content:space-between}
</style></head><body>
<div class="cabecera"><div><h1>Carnet de ${escapar(mascota.nombre)}</h1><p>${escapar(clinica.nombre)}${clinica.telefono ? ` · Tel. ${escapar(clinica.telefono)}` : ''}${clinica.direccion ? ` · ${escapar(clinica.direccion)}` : ''}</p></div><div class="marca">Vet<i>Carnet</i></div></div>
<div class="cinta"></div>
<div class="ficha">${dato('Especie', textoEspecie(mascota.especie))}${dato('Raza', mascota.raza || 'Sin dato')}${dato('Sexo', textoSexo(mascota.sexo))}${dato('Edad', edad(mascota.nacimiento, hoy))}${dato('Nacimiento', mascota.nacimiento ? fechaCorta(mascota.nacimiento) : 'Sin dato')}${dato('Peso', formatearPeso(mascota.peso))}${dato('Color', mascota.color || 'Sin dato')}${dato('Tutor/a', mascota.tutor)}</div>
<h2>Vacunas</h2><table><thead><tr><th>Fecha</th><th>Vacuna</th><th>Lote</th><th>Próxima</th><th>Estado</th></tr></thead><tbody>${filas(vacunas, hoy)}</tbody></table>
<h2>Desparasitaciones y otros</h2><table><thead><tr><th>Fecha</th><th>Producto</th><th>Lote</th><th>Próxima</th><th>Estado</th></tr></thead><tbody>${filas(otras, hoy)}</tbody></table>
<div class="pie"><span>Emitido el ${fechaLarga(hoy)}</span><span>Documento generado con VetCarnet</span></div>
</body></html>`;
}

/** Resumen corto en texto para mandar por WhatsApp. */
export function textoCarnet({ clinica, mascota, dosis, hoy }: DatosCarnet): string {
  const pendientes = dosis.filter((d) => !d.cumplida && d.proxima).sort((a, b) => (a.proxima! < b.proxima! ? -1 : 1));
  const lineas = [
    `Carnet de ${mascota.nombre} (${textoEspecie(mascota.especie).toLowerCase()}) — ${clinica.nombre}`,
    '',
    ...dosis.filter((d) => !d.cumplida).map((d) => `• ${d.nombre}: aplicada ${fechaCorta(d.fecha)}${d.lote ? `, lote ${d.lote}` : ''}${d.proxima ? `; próxima ${fechaCorta(d.proxima)}` : ''}`),
  ];
  if (pendientes[0]) lineas.push('', `Próxima dosis: ${pendientes[0].nombre} el ${fechaLarga(pendientes[0].proxima!)}.`);
  lineas.push('', `Emitido el ${fechaCorta(hoy)}.`);
  return lineas.join('\n');
}
