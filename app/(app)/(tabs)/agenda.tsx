import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Aparece, Aviso, BotonRedondo, Cargando, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Separador, TituloSeccion } from '../../../src/components/ui';
import { ChipReserva, FilaDosis } from '../../../src/components/vet';
import { dosisPendientes } from '../../../src/db/dosis';
import { turnosEntre } from '../../../src/db/reservas';
import { useDatos } from '../../../src/hooks/useDatos';
import { textoFranja } from '../../../src/lib/catalogo';
import { diaCorto, diasDeSemana, fechaConDia, fechaDiaMes, hoyISO, inicioSemana, sumarDias } from '../../../src/lib/fechas';
import { cantidad } from '../../../src/lib/format';
import { armarSemana } from '../../../src/lib/panel';
import { fechaVigente } from '../../../src/lib/reservas';
import { filtroTutor, usePermiso, useSesion } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { colores, espacios } from '../../../src/ui/tokens';
import { Text } from '../../../src/components/ui/Texto';
import { useTema } from '../../../src/ui/tema';

export default function Agenda() {
  const { c } = useTema();
  const db = useSQLiteContext();
  const router = useRouter();
  const sesion = useSesion();
  const verPanel = usePermiso('verPanel');
  const filtro = filtroTutor(sesion);
  const hoy = hoyISO();
  const [lunes, setLunes] = useState(inicioSemana(hoy));
  const [dia, setDia] = useState(hoy);
  const domingo = sumarDias(lunes, 6);

  const { datos, error, recargar } = useDatos(async () => {
    const [dosis, turnos, vencidas] = await Promise.all([
      dosisPendientes(db, { desde: lunes, hasta: domingo, duenoId: filtro }),
      turnosEntre(db, lunes, domingo, filtro),
      dosisPendientes(db, { hasta: sumarDias(hoy, -1), duenoId: filtro }),
    ]);
    return { dosis, turnos, vencidas };
  }, [db, lunes, domingo, filtro, hoy]);

  const semana = datos ? armarSemana(lunes, datos.turnos.map((t) => ({ fecha: fechaVigente(t) })), datos.dosis.map((d) => ({ proxima: d.proxima! })), hoy) : null;
  const dosisDia = datos?.dosis.filter((d) => d.proxima === dia) ?? [];
  const turnosDia = datos?.turnos.filter((t) => fechaVigente(t) === dia) ?? [];

  function moverSemana(delta: number) {
    const nuevo = sumarDias(lunes, delta * 7);
    setLunes(nuevo);
    setDia(delta === 0 ? hoy : nuevo);
  }

  return (
    <Pantalla
      conBarraInferior
      encabezado={
        <EncabezadoApp
          titulo={sesion?.rol === 'tutor' ? 'Turnos y dosis' : 'Agenda'}
          subtitulo={`Semana del ${fechaDiaMes(lunes)} al ${fechaDiaMes(domingo)}`}
          acciones={
            <>
              {verPanel ? <BotonRedondo icono="stats-chart-outline" etiqueta="Panel semanal" onPress={() => router.push('/panel')} /> : null}
              <BotonRedondo icono="file-tray-full-outline" etiqueta="Bandeja de turnos" onPress={() => router.push('/reservas')} />
            </>
          }
        />
      }
    >
      <Aparece>
        <Hoja style={{ gap: espacios.m }}>
          <View className="flex-row items-center justify-between">
            <Pressable onPress={() => moverSemana(-1)} accessibilityRole="button" accessibilityLabel="Semana anterior" className="w-[42px] h-[42px] rounded-[21px] bg-cian-suave dark:bg-noche-suave items-center justify-center">
              <Ionicons name="chevron-back" size={20} color={c.marca} />
            </Pressable>
            <Pressable onPress={() => moverSemana(0)} accessibilityRole="button" accessibilityLabel="Volver a esta semana" className="px-[16px] h-[38px] rounded-pildora border-[1.5px] border-borde-cian dark:border-noche-borde justify-center">
              <Text className="text-[13.5px] font-extrabold text-oscuro dark:text-noche-marca">{lunes === inicioSemana(hoy) ? 'Esta semana' : 'Ir a hoy'}</Text>
            </Pressable>
            <Pressable onPress={() => moverSemana(1)} accessibilityRole="button" accessibilityLabel="Semana siguiente" className="w-[42px] h-[42px] rounded-[21px] bg-cian-suave dark:bg-noche-suave items-center justify-center">
              <Ionicons name="chevron-forward" size={20} color={c.marca} />
            </Pressable>
          </View>
          <View className="flex-row gap-[4px]">
            {diasDeSemana(lunes).map((f, i) => {
              const d = semana?.[i];
              const activo = f === dia;
              const carga = (d?.turnos ?? 0) + (d?.dosis ?? 0);
              return (
                <Pressable
                  key={f}
                  onPress={() => setDia(f)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: activo }}
                  accessibilityLabel={`${fechaConDia(f)}: ${d?.turnos ?? 0} turnos y ${d?.dosis ?? 0} dosis`}
                  className={`flex-1 items-center py-[8px] rounded-campo gap-[2px] ${activo ? 'bg-secundario' : 'bg-fondo dark:bg-noche-fondo'} ${f === hoy && !activo ? 'border-[1.5px] border-primario' : ''}`}
                >
                  <Text className={`text-[11.5px] font-bold capitalize ${activo ? 'text-white' : 'text-gris dark:text-noche-gris'}`}>{diaCorto(f)}</Text>
                  <Text className={`text-[18px] font-black ${activo ? 'text-white' : 'text-tinta dark:text-noche-tinta'}`}>{Number(f.slice(8))}</Text>
                  <View className="flex-row gap-[3px] h-[7px]">
                    {d?.turnos ? <View className="w-[7px] h-[7px] rounded-[4px]" style={{ backgroundColor: activo ? colores.blanco : colores.acento }} /> : null}
                    {d?.dosis ? <View className="w-[7px] h-[7px] rounded-[4px]" style={{ backgroundColor: activo ? colores.cianClaro : colores.secundario }} /> : null}
                    {!carga ? <View className="w-[7px] h-[7px] rounded-[4px]" style={{ backgroundColor: 'transparent' }} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
          <View className="flex-row items-center gap-[5px] justify-center">
            <View className="w-[7px] h-[7px] rounded-[4px]" style={{ backgroundColor: colores.acento }} />
            <Text className="text-[12px] text-gris dark:text-noche-gris">Turnos</Text>
            <View className="w-[7px] h-[7px] rounded-[4px]" style={{ backgroundColor: colores.secundario, marginLeft: 10 }} />
            <Text className="text-[12px] text-gris dark:text-noche-gris">Dosis que vencen</Text>
          </View>
        </Hoja>
      </Aparece>

      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando />
      ) : (
        <>
          {datos.vencidas.length > 0 && sesion?.rol !== 'tutor' ? (
            <Aparece indice={1}>
              <Hoja relleno={espacios.m}>
                <OpcionHoja
                  icono="alert-circle"
                  variante="peligro"
                  texto={`${datos.vencidas.length} ${datos.vencidas.length === 1 ? 'dosis vencida' : 'dosis vencidas'} sin aplicar`}
                  detalle="Escribe a los tutores desde Recordatorios"
                  onPress={() => router.push('/recordatorios')}
                />
              </Hoja>
            </Aparece>
          ) : null}
          <Aparece indice={2}>
            <TituloSeccion titulo={fechaConDia(dia).replace(/^./, (c) => c.toUpperCase())} subtitulo={`${cantidad(turnosDia.length, 'turno')} · ${cantidad(dosisDia.length, 'dosis', 'dosis')}`} icono="calendar" />
          </Aparece>
          {turnosDia.length === 0 && dosisDia.length === 0 ? (
            <Aparece indice={3}>
              <Aviso imagen={vacios.alDia} titulo="Día libre" mensaje="No hay turnos ni dosis para este día." accion={sesion?.rol === 'tutor' ? 'Pedir turno' : undefined} onAccion={() => router.push('/reserva-nueva')} />
            </Aparece>
          ) : (
            <>
              {turnosDia.length > 0 ? (
                <Aparece indice={3}>
                  <Hoja relleno={espacios.m}>
                    {turnosDia.map((t, i) => (
                      <View key={t.id}>
                        {i > 0 ? <Separador /> : null}
                        <OpcionHoja
                          icono="calendar"
                          variante="acento"
                          texto={`${t.mascota}${sesion?.rol === 'tutor' ? '' : ` · ${t.tutor}`}`}
                          detalle={`${textoFranja(t.franja)}${t.motivo ? ` · ${t.motivo}` : ''}`}
                          onPress={() => router.push({ pathname: '/reserva/[id]', params: { id: t.id } })}
                          derecha={<ChipReserva estado={t.estado} />}
                        />
                      </View>
                    ))}
                  </Hoja>
                </Aparece>
              ) : null}
              {dosisDia.length > 0 ? (
                <Aparece indice={4}>
                  <Hoja relleno={espacios.m}>
                    {dosisDia.map((d, i) => (
                      <View key={d.id}>
                        {i > 0 ? <Separador /> : null}
                        <FilaDosis d={d} titulo={`${d.mascota}${sesion?.rol === 'tutor' ? '' : ` · ${d.tutor}`}`} onPress={() => router.push({ pathname: '/dosis/[id]', params: { id: d.id } })} />
                      </View>
                    ))}
                  </Hoja>
                </Aparece>
              ) : null}
            </>
          )}
        </>
      )}
    </Pantalla>
  );
}
