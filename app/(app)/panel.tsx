import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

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
import { Text } from '../../src/components/ui/Texto';
import { useTema } from '../../src/ui/tema';

export default function PantallaPanel() {
  return (
    <Restringido accion="verPanel" titulo="Panel de la clínica">
      <Panel />
    </Restringido>
  );
}

function Panel() {
  const { c } = useTema();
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
          <Pressable onPress={() => setLunes(sumarDias(lunes, -7))} accessibilityRole="button" accessibilityLabel="Semana anterior" className="w-[42px] h-[42px] rounded-[21px] bg-cian-suave dark:bg-noche-suave items-center justify-center">
            <Ionicons name="chevron-back" size={20} color={c.marca} />
          </Pressable>
          <Pressable onPress={() => setLunes(inicioSemana(hoy))} accessibilityRole="button">
            <Text className="text-[14.5px] font-extrabold text-oscuro dark:text-noche-marca">{lunes === inicioSemana(hoy) ? 'Esta semana' : 'Ir a esta semana'}</Text>
          </Pressable>
          <Pressable onPress={() => setLunes(sumarDias(lunes, 7))} accessibilityRole="button" accessibilityLabel="Semana siguiente" className="w-[42px] h-[42px] rounded-[21px] bg-cian-suave dark:bg-noche-suave items-center justify-center">
            <Ionicons name="chevron-forward" size={20} color={c.marca} />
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
              <View className="flex-row flex-wrap">
                {(
                  [
                    ['calendar', String(totales.turnos), 'turnos', 'marca'],
                    ['eyedrop', String(totales.dosis), 'dosis que vencen', 'oscuro'],
                    ['alert-circle', String(datos.vencidas.length), 'vencidas sin aplicar', 'peligro'],
                    ['mail-unread', String(datos.porResponder), 'pedidos por responder', 'acento'],
                  ] as const
                ).map(([icono, valor, etiqueta, variante], i) => (
                  <View key={etiqueta} style={[estilos.dato, i < 2 && estilos.datoArriba, i < 2 && { borderBottomColor: c.linea }]}>
                    <IconoMarca icono={icono} tamano={44} variante={variante} />
                    <View style={{ flex: 1 }}>
                      <Text className="text-[22px] font-black text-tinta dark:text-noche-tinta">{valor}</Text>
                      <Text className="text-[12.5px] text-gris dark:text-noche-gris" numberOfLines={2}>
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
              <View className="flex-row items-end gap-[8px]" style={{ height: alto + 40 }} accessible accessibilityLabel={semana.map((d) => `${fechaConDia(d.fecha)}: ${d.turnos} turnos y ${d.dosis} dosis`).join('. ')}>
                {semana.map((d) => {
                  const escala = totales.pico ? alto / totales.pico : 0;
                  return (
                    <View key={d.fecha} className="flex-1 items-center gap-[4px]">
                      <Text className="text-[12px] font-extrabold text-tinta dark:text-noche-tinta h-[16px]">{d.turnos + d.dosis || ''}</Text>
                      <View style={{ justifyContent: 'flex-end', height: alto }}>
                        <View className="w-[22px] rounded-[6px] mt-[2px]" style={{ height: d.dosis * escala, backgroundColor: d.vencidas ? colores.peligro : colores.secundario }} />
                        <View className="w-[22px] rounded-[6px] mt-[2px]" style={{ height: d.turnos * escala, backgroundColor: colores.acento }} />
                      </View>
                      <Text className={`text-[12px] capitalize ${d.fecha === hoy ? 'text-oscuro dark:text-noche-marca font-black' : 'font-bold text-gris dark:text-noche-gris'}`}>{diaCorto(d.fecha)}</Text>
                    </View>
                  );
                })}
              </View>
              <View className="flex-row items-center gap-[5px] justify-center flex-wrap">
                <View className="w-[9px] h-[9px] rounded-[5px]" style={{ backgroundColor: colores.acento }} />
                <Text className="text-[12.5px] text-gris dark:text-noche-gris">Turnos</Text>
                <View className="w-[9px] h-[9px] rounded-[5px]" style={{ backgroundColor: colores.secundario, marginLeft: 10 }} />
                <Text className="text-[12.5px] text-gris dark:text-noche-gris">Dosis</Text>
                <View className="w-[9px] h-[9px] rounded-[5px]" style={{ backgroundColor: colores.peligro, marginLeft: 10 }} />
                <Text className="text-[12.5px] text-gris dark:text-noche-gris">Vencidas</Text>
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
  dato: { width: '50%', flexDirection: 'row', alignItems: 'center', gap: espacios.m, paddingVertical: espacios.m, paddingRight: espacios.s },
  datoArriba: { borderBottomWidth: 1, borderBottomColor: colores.linea },
});
