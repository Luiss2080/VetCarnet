import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Aparece, BotonContorno, BotonDegradado, EncabezadoApp, FilaDato, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { Restringido } from '../../src/components/vet';
import { datosClinica } from '../../src/db/ajustes';
import { exportarBase, restaurarBase } from '../../src/db/respaldo';
import { useDatos } from '../../src/hooks/useDatos';
import { compartirTexto, elegirArchivoTexto } from '../../src/lib/archivos';
import { textoTipo } from '../../src/lib/catalogo';
import { aCSV } from '../../src/lib/csv';
import { hoyISO } from '../../src/lib/fechas';
import { volver } from '../../src/lib/navegacion';
import { reprogramarAvisos } from '../../src/lib/notificaciones';
import { leerRespaldo, nombreArchivoRespaldo, resumenRespaldo } from '../../src/lib/respaldo';
import { colores, espacios } from '../../src/ui/tokens';

export default function PantallaRespaldo() {
  return (
    <Restringido accion="respaldo" titulo="Respaldo">
      <Respaldo />
    </Restringido>
  );
}

function Respaldo() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const [ocupado, setOcupado] = useState<'json' | 'csv' | 'restaurar' | null>(null);
  const { datos, recargar } = useDatos(() => exportarBase(db), [db]);

  async function exportar() {
    setOcupado('json');
    try {
      const r = await exportarBase(db);
      await compartirTexto(nombreArchivoRespaldo(), JSON.stringify(r), 'application/json');
    } catch (e) {
      dialogos.avisar({ titulo: 'No se pudo exportar', mensaje: e instanceof Error ? e.message : 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setOcupado(null);
    }
  }

  async function exportarCsv() {
    setOcupado('csv');
    try {
      const filas = await db.getAllAsync<{ mascota: string; especie: string; tutor: string; telefono: string | null; nombre: string; tipo: string; fecha: string; lote: string | null; proxima: string | null; cumplida: number }>(
        `SELECT m.nombre AS mascota, m.especie, d.nombre AS tutor, d.telefono, v.nombre, v.tipo, v.fecha, v.lote, v.proxima, v.cumplida
         FROM vacunas v JOIN mascotas m ON m.id = v.mascota_id JOIN duenos d ON d.id = m.dueno_id ORDER BY m.nombre, v.fecha`,
      );
      const csv = aCSV(
        ['Mascota', 'Especie', 'Tutor', 'Teléfono', 'Producto', 'Tipo', 'Aplicada', 'Lote', 'Próxima', 'Estado'],
        filas.map((f) => [f.mascota, f.especie, f.tutor, f.telefono, f.nombre, textoTipo(f.tipo), f.fecha, f.lote, f.proxima, f.cumplida ? 'Reemplazada' : 'Vigente']),
      );
      await compartirTexto(`vetcarnet-dosis-${hoyISO()}.csv`, csv, 'text/csv');
    } catch (e) {
      dialogos.avisar({ titulo: 'No se pudo exportar', mensaje: e instanceof Error ? e.message : 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setOcupado(null);
    }
  }

  async function restaurar() {
    try {
      const archivo = await elegirArchivoTexto();
      if (!archivo) return;
      const leido = leerRespaldo(archivo.texto);
      if ('error' in leido) {
        dialogos.avisar({ titulo: 'Archivo no válido', mensaje: leido.error, tipo: 'error' });
        return;
      }
      const ok = await dialogos.confirmar({
        titulo: '¿Restaurar este respaldo?',
        mensaje: `«${archivo.nombre}» trae ${resumenRespaldo(leido.respaldo)}.\n\nSe reemplazan TODOS los datos actuales de la clínica. Esta acción no se puede deshacer.`,
        tipo: 'aviso',
        peligro: true,
        textoAceptar: 'Restaurar',
      });
      if (!ok) return;
      setOcupado('restaurar');
      await restaurarBase(db, leido.respaldo);
      const c = await datosClinica(db);
      await reprogramarAvisos(db, c.avisos);
      await recargar();
      dialogos.avisar({ titulo: 'Respaldo restaurado', mensaje: 'Los datos de la clínica son los del archivo.', tipo: 'exito' });
    } catch (e) {
      console.error(e);
      dialogos.avisar({ titulo: 'No se pudo restaurar', mensaje: 'El archivo no se pudo leer. Los datos actuales no cambiaron.', tipo: 'error' });
    } finally {
      setOcupado(null);
    }
  }

  const n = (t: keyof NonNullable<typeof datos>['tablas']) => String(datos?.tablas[t].length ?? '…');

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Respaldo" subtitulo="Que un teléfono perdido no borre la clínica" onAtras={() => volver(router)} />}>
      <Aparece>
        <Hoja acento relleno={espacios.xl}>
          <TituloSeccion titulo="Lo que hay en este teléfono" icono="server" />
          <View style={{ marginTop: espacios.m }}>
            <FilaDato etiqueta="Mascotas" valor={n('mascotas')} />
            <FilaDato etiqueta="Tutores" valor={n('duenos')} />
            <FilaDato etiqueta="Dosis aplicadas" valor={n('vacunas')} />
            <FilaDato etiqueta="Visitas" valor={n('consultas')} />
            <FilaDato etiqueta="Turnos" valor={n('reservas')} />
            <FilaDato etiqueta="Esquemas" valor={n('esquemas')} separador={false} />
          </View>
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.xl} style={{ gap: espacios.m }}>
          <TituloSeccion titulo="Guardar una copia" subtitulo="Un archivo con toda la clínica; guárdalo en tu nube o mándalo por correo" />
          <BotonDegradado texto="Exportar respaldo (JSON)" icono="cloud-download-outline" onPress={exportar} cargando={ocupado === 'json'} />
          <BotonContorno texto="Exportar dosis para planilla (CSV)" icono="grid-outline" onPress={exportarCsv} deshabilitado={!!ocupado} />
        </Hoja>
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.xl} style={{ gap: espacios.m }}>
          <TituloSeccion titulo="Recuperar" subtitulo="En un teléfono nuevo, entra con tu cuenta y elige el archivo" />
          <BotonContorno texto={ocupado === 'restaurar' ? 'Restaurando…' : 'Restaurar desde un archivo'} icono="cloud-upload-outline" peligro onPress={restaurar} deshabilitado={!!ocupado} />
          <Text style={estilos.nota}>Restaurar reemplaza los datos actuales. Antes, exporta una copia por si acaso.</Text>
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  nota: { fontSize: 12.5, color: colores.gris, lineHeight: 18 },
});
