import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Aparece, Aviso, Cargando, EncabezadoApp, Hoja, IconoMarca, OpcionHoja, Pantalla, Separador, TituloSeccion } from '../../src/components/ui';
import { Restringido } from '../../src/components/vet';
import { dosisPendientes } from '../../src/db/dosis';
import { contarPendientes, turnosEntre } from '../../src/db/reservas';
import { useDatos } from '../../src/hooks/useDatos';
import { diaCorto, fechaConDia, fechaDiaMes, hoyISO, inicioSemana, sumarDias } from '../../src/lib/fechas';
import { cantidad } from '../../src/lib/format';
import { armarSemana, totalesSemana } from '../../src/lib/panel';
import { fechaVigente } from '../../src/lib/reservas';
import { volver } from '../../src/lib/navegacion';
import { vacios } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';

export default function PantallaPanel() {
  return (
    <Restringido accion="verPanel" titulo="Panel de la clínica">
      <Panel />
    </Restringido>
  );
}

function Panel() {
  const db = useSQLiteContext();
  const router = useRouter();
  const hoy = hoyISO();
  const [lunes, setLunes] = useState(inicioSemana(hoy));
  const domingo = sumarDias(lunes, 6);
  const { datos, error, recargar } = useDatos(async () => {
    const [dosis, turnos, vencidas, porResponder] = await Promise.all([
      dosisPendientes(db, { desde: lunes, hasta: domingo }),
      turnosEntre(db, lunes, domingo),
      dosisPendientes(db, { hasta: sumarDias(hoy, -1) }),
      contarPendientes(db),
    ]);
    return { dosis, turnos, vencidas, porResponder };
  }, [db, lunes, domingo, hoy]);

  const semana = datos ? armarSemana(lunes, datos.turnos.map((t) => ({ fecha: fechaVigente(t) })), datos.dosis.map((d) => ({ proxima: d.proxima! })), hoy) : [];
  const totales = totalesSemana(semana);
  const alto = 120;

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Panel semanal" subtitulo={`Del ${fechaDiaMes(lunes)} al ${fechaDiaMes(domingo)}`} onAtras={() => volver(router)} />}>
      <Aparece>
        <Hoja style={estilos.navegacion}>
          <Pressable onPress={() => setLunes(sumarDias(lunes, -7))} accessibilityRole="button" accessibilityLabel="Semana anterior" style={estilos.flecha}>
            <Ionicons name="chevron-back" size={20} color={colores.oscuro} />
          </Pressable>
          <Pressable onPress={() => setLunes(inicioSemana(hoy))} accessibilityRole="button">
            <Text style={estilos.semana}>{lunes === inicioSemana(hoy) ? 'Esta semana' : 'Ir a esta semana'}</Text>
          </Pressable>
          <Pressable onPress={() => setLunes(sumarDias(lunes, 7))} accessibilityRole="button" accessibilityLabel="Semana siguiente" style={estilos.flecha}>
            <Ionicons name="chevron-forward" size={20} color={colores.oscuro} />
          </Pressable>
        </Hoja>
      </Aparece>

      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando />
      ) : (
        <>
          <Aparece indice={1}>
            <Hoja acento relleno={espacios.l}>
              <View style={estilos.grilla}>
                {(
                  [
                    ['calendar', String(totales.turnos), 'turnos', 'marca'],
                    ['eyedrop', String(totales.dosis), 'dosis que vencen', 'oscuro'],
                    ['alert-circle', String(datos.vencidas.length), 'vencidas sin aplicar', 'peligro'],
                    ['mail-unread', String(datos.porResponder), 'pedidos por responder', 'acento'],
                  ] as const
                ).map(([icono, valor, etiqueta, variante], i) => (
                  <View key={etiqueta} style={[estilos.dato, i < 2 && estilos.datoArriba]}>
                    <IconoMarca icono={icono} tamano={44} variante={variante} />
                    <View style={{ flex: 1 }}>
                      <Text style={estilos.datoValor}>{valor}</Text>
                      <Text style={estilos.gris} numberOfLines={2}>
                        {etiqueta}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </Hoja>
          </Aparece>

          <Aparece indice={2}>
            <TituloSeccion titulo="Carga por día" subtitulo="Turnos y dosis que vencen" icono="stats-chart" />
          </Aparece>
          <Aparece indice={3}>
            <Hoja relleno={espacios.l} style={{ gap: espacios.m }}>
              <View style={[estilos.barras, { height: alto + 40 }]} accessible accessibilityLabel={semana.map((d) => `${fechaConDia(d.fecha)}: ${d.turnos} turnos y ${d.dosis} dosis`).join('. ')}>
                {semana.map((d) => {
                  const escala = totales.pico ? alto / totales.pico : 0;
                  return (
                    <View key={d.fecha} style={estilos.columna}>
                      <Text style={estilos.cuenta}>{d.turnos + d.dosis || ''}</Text>
                      <View style={{ justifyContent: 'flex-end', height: alto }}>
                        <View style={[estilos.barra, { height: d.dosis * escala, backgroundColor: d.vencidas ? colores.peligro : colores.secundario }]} />
                        <View style={[estilos.barra, { height: d.turnos * escala, backgroundColor: colores.acento }]} />
                      </View>
                      <Text style={[estilos.dia, d.fecha === hoy && estilos.diaHoy]}>{diaCorto(d.fecha)}</Text>
                    </View>
                  );
                })}
              </View>
              <View style={estilos.leyenda}>
                <View style={[estilos.punto, { backgroundColor: colores.acento }]} />
                <Text style={estilos.gris}>Turnos</Text>
                <View style={[estilos.punto, { backgroundColor: colores.secundario, marginLeft: 10 }]} />
                <Text style={estilos.gris}>Dosis</Text>
                <View style={[estilos.punto, { backgroundColor: colores.peligro, marginLeft: 10 }]} />
                <Text style={estilos.gris}>Vencidas</Text>
              </View>
            </Hoja>
          </Aparece>

          <Aparece indice={4}>
            <TituloSeccion titulo="Detalle de la semana" />
          </Aparece>
          <Aparece indice={5}>
            <Hoja relleno={espacios.m}>
              {semana.map((d, i) => (
                <View key={d.fecha}>
                  {i > 0 ? <Separador /> : null}
                  <OpcionHoja
                    icono={d.fecha === hoy ? 'today' : 'calendar-outline'}
                    variante={d.fecha === hoy ? 'acento' : 'marca'}
                    texto={fechaConDia(d.fecha).replace(/^./, (c) => c.toUpperCase())}
                    detalle={d.turnos + d.dosis === 0 ? 'Sin carga' : `${cantidad(d.turnos, 'turno')} · ${cantidad(d.dosis, 'dosis', 'dosis')}${d.vencidas ? ` (${cantidad(d.vencidas, 'vencida')})` : ''}`}
                    onPress={() => router.push('/agenda')}
                  />
                </View>
              ))}
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  navegacion: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  flecha: { width: 42, height: 42, borderRadius: 21, backgroundColor: colores.cianSuave, alignItems: 'center', justifyContent: 'center' },
  semana: { fontSize: 14.5, fontWeight: '800', color: colores.oscuro },
  grilla: { flexDirection: 'row', flexWrap: 'wrap' },
  dato: { width: '50%', flexDirection: 'row', alignItems: 'center', gap: espacios.m, paddingVertical: espacios.m, paddingRight: espacios.s },
  datoArriba: { borderBottomWidth: 1, borderBottomColor: colores.linea },
  datoValor: { fontSize: 22, fontWeight: '900', color: colores.tinta },
  gris: { fontSize: 12.5, color: colores.gris },
  barras: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  columna: { flex: 1, alignItems: 'center', gap: 4 },
  cuenta: { fontSize: 12, fontWeight: '800', color: colores.tinta, height: 16 },
  barra: { width: 22, borderRadius: 6, marginTop: 2 },
  dia: { fontSize: 12, fontWeight: '700', color: colores.gris, textTransform: 'capitalize' },
  diaHoy: { color: colores.oscuro, fontWeight: '900' },
  leyenda: { flexDirection: 'row', alignItems: 'center', gap: 5, justifyContent: 'center', flexWrap: 'wrap' },
  punto: { width: 9, height: 9, borderRadius: 5 },
});
