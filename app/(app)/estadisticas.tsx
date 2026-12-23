import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';

import { Anillo, GraficoBarras, GraficoDona, type Porcion } from '../../src/components/graficos';
import { Aparece, Aviso, BotonRedondo, Cargando, Contador, EncabezadoApp, Hoja, IconoMarca, Pantalla, Rejilla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { datosEstadisticas } from '../../src/db/estadisticas';
import { useDatos } from '../../src/hooks/useDatos';
import { aplicacionesPorMes, cumplimiento, turnosPorEstado, vacunacionPorEspecie } from '../../src/lib/estadisticas';
import { hoyISO } from '../../src/lib/fechas';
import { formatearMontoCorto } from '../../src/lib/format';
import { volver } from '../../src/lib/navegacion';
import { compartirTexto } from '../../src/lib/compartir';
import { filtroTutor, useSesion } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { useDisposicion } from '../../src/ui/responsivo';
import { colores, espacios } from '../../src/ui/tokens';

const COLOR_TURNO: Record<string, string> = {
  pendiente: colores.aviso,
  propuesta: colores.secundario,
  confirmada: colores.exito,
  atendida: colores.profundo,
  rechazada: colores.peligro,
  cancelada: '#94A3B8',
};

type Periodo = 3 | 6 | 12;

export default function Estadisticas() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const filtro = filtroTutor(sesion);
  const tutor = sesion?.rol === 'tutor';
  const hoy = hoyISO();
  const { tablet } = useDisposicion();
  const [meses, setMeses] = useState<Periodo>(6);
  const [refrescando, setRefrescando] = useState(false);
  const { datos, error, recargar } = useDatos(() => datosEstadisticas(db, filtro), [db, filtro]);

  if (error) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Estadísticas" onAtras={() => volver(router)} />}>
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      </Pantalla>
    );
  }

  const especies = datos ? vacunacionPorEspecie(datos.mascotas, hoy) : [];
  const turnos = datos ? turnosPorEstado(datos.turnos) : [];
  const cumple = datos ? cumplimiento(datos.dosis, hoy) : { porcentaje: 0, vigentes: 0, vencidas: 0 };
  const porMes = datos ? aplicacionesPorMes(datos.dosis.map((d) => d.fecha), hoy, meses) : [];
  const porciones: Porcion[] = turnos.map((t) => ({ ...t, color: COLOR_TURNO[t.clave] ?? colores.gris }));

  function periodo() {
    dialogos.opciones('Período del gráfico', ([3, 6, 12] as Periodo[]).map((n) => ({ icono: 'calendar', texto: `Últimos ${n} meses`, marcada: meses === n, onPress: () => setMeses(n) })));
  }

  async function compartir() {
    if (!datos) return;
    const texto = [
      tutor ? 'Resumen de mis mascotas (VetCarnet)' : 'Resumen de la clínica (VetCarnet)',
      `Mascotas: ${datos.mascotas.length}`,
      `Dosis registradas: ${datos.dosis.length}`,
      `Cumplimiento del calendario: ${cumple.porcentaje} % (${cumple.vencidas} vencidas)`,
      `Turnos: ${datos.turnos.length}`,
      ...especies.map((e) => `${e.etiqueta}: ${e.alDia} de ${e.total} al día`),
    ].join('\n');
    const r = await compartirTexto(texto, 'Resumen de VetCarnet');
    if (r === 'copiado') dialogos.toast('Resumen copiado para pegar donde quieras', { tipo: 'info' });
  }

  return (
    <Pantalla
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          tintColor={colores.secundario}
          colors={[colores.secundario]}
          onRefresh={async () => {
            setRefrescando(true);
            await recargar();
            setRefrescando(false);
          }}
        />
      }
      encabezado={
        <EncabezadoApp
          titulo="Estadísticas"
          subtitulo={tutor ? 'Tus mascotas en números' : 'La clínica en números'}
          onAtras={() => volver(router)}
          acciones={
            <>
              <BotonRedondo icono="calendar-outline" etiqueta="Elegir período" onPress={periodo} />
              <BotonRedondo icono="share-social-outline" etiqueta="Compartir resumen" onPress={compartir} />
            </>
          }
        />
      }
    >
      {!datos ? (
        <Cargando />
      ) : datos.mascotas.length === 0 ? (
        <Aviso imagen={vacios.mascotas} titulo="Sin datos todavía" mensaje="Cuando haya mascotas y dosis cargadas, aquí vas a ver los gráficos." />
      ) : (
        <>
          <Aparece>
            <Rejilla columnas={tablet ? 4 : 2} maximo={4} separacion={espacios.m}>
              <Tarjeta icono="paw" titulo="Mascotas" valor={datos.mascotas.length} />
              <Tarjeta icono="eyedrop" titulo="Dosis" valor={datos.dosis.length} variante="acento" />
              <Tarjeta icono="calendar" titulo="Turnos" valor={datos.turnos.length} variante="oscuro" />
              <Tarjeta icono="medkit" titulo="Visitas" valor={datos.visitas.n} detalle={tutor ? undefined : formatearMontoCorto(datos.visitas.total)} variante="exito" />
            </Rejilla>
          </Aparece>

          <Rejilla maximo={2}>
            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} style={estilos.bloque}>
                <TituloSeccion titulo="Cumplimiento" subtitulo="Dosis programadas al día" icono="shield-checkmark" />
                <View style={estilos.cumple}>
                  <Anillo porcentaje={cumple.porcentaje} etiqueta="Cumplimiento del calendario" />
                  <View style={{ flex: 1, gap: 8 }}>
                    <Dato icono="checkmark-circle" color={colores.exito} texto="Vigentes o cumplidas" valor={cumple.vigentes} />
                    <Dato icono="alert-circle" color={colores.peligro} texto="Vencidas sin aplicar" valor={cumple.vencidas} />
                  </View>
                </View>
              </Hoja>
            </Aparece>

            <Aparece indice={2}>
              <Hoja relleno={espacios.xl} style={estilos.bloque}>
                <TituloSeccion titulo="Turnos por estado" subtitulo="Todos los pedidos" icono="pie-chart" />
                {porciones.length === 0 ? <Text style={estilos.gris}>Todavía no hay turnos.</Text> : <GraficoDona datos={porciones} centro={String(datos.turnos.length)} subtitulo="turnos" descripcion="Turnos por estado" />}
              </Hoja>
            </Aparece>

            <Aparece indice={3}>
              <Hoja relleno={espacios.xl} style={estilos.bloque}>
                <TituloSeccion titulo="Vacunación por especie" subtitulo="Mascotas con el carnet al día" icono="bar-chart" />
                <GraficoBarras datos={especies.map((e) => ({ clave: e.especie, etiqueta: e.etiqueta, valor: e.total, parte: e.alDia }))} descripcion="Mascotas por especie y cuántas están al día" />
              </Hoja>
            </Aparece>

            <Aparece indice={4}>
              <Hoja relleno={espacios.xl} style={estilos.bloque}>
                <TituloSeccion titulo="Aplicaciones por mes" subtitulo={`Últimos ${meses} meses`} icono="trending-up" accion="Período" onAccion={periodo} />
                <GraficoBarras datos={porMes} descripcion="Dosis aplicadas por mes" color={['#FB923C', '#EA580C']} />
              </Hoja>
            </Aparece>
          </Rejilla>
        </>
      )}
    </Pantalla>
  );
}

function Tarjeta({ icono, titulo, valor, detalle, variante = 'marca' }: { icono: keyof typeof Ionicons.glyphMap; titulo: string; valor: number; detalle?: string; variante?: 'marca' | 'acento' | 'oscuro' | 'exito' }) {
  return (
    <Hoja relleno={espacios.l} style={estilos.tarjeta}>
      <IconoMarca icono={icono} tamano={40} variante={variante} />
      <Contador valor={valor} style={estilos.numero} accessibilityLabel={`${titulo}: ${valor}`} />
      <Text style={estilos.gris}>{titulo}</Text>
      {detalle ? <Text style={estilos.detalle}>{detalle}</Text> : null}
    </Hoja>
  );
}

function Dato({ icono, color, texto, valor }: { icono: keyof typeof Ionicons.glyphMap; color: string; texto: string; valor: number }) {
  return (
    <View style={estilos.dato}>
      <Ionicons name={icono} size={20} color={color} />
      <Text style={[estilos.gris, { flex: 1 }]}>{texto}</Text>
      <Contador valor={valor} style={estilos.valor} />
    </View>
  );
}

const estilos = StyleSheet.create({
  bloque: { gap: espacios.l },
  tarjeta: { gap: 4, minHeight: 130 },
  numero: { fontSize: 28, fontWeight: '900', color: colores.tinta, marginTop: 6 },
  gris: { fontSize: 13.5, color: colores.gris },
  detalle: { fontSize: 12.5, fontWeight: '800', color: colores.exitoOscuro },
  cumple: { flexDirection: 'row', alignItems: 'center', gap: espacios.xl },
  dato: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  valor: { fontSize: 16, fontWeight: '900', color: colores.tinta },
});
