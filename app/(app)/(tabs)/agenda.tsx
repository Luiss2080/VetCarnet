import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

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
import { colores, espacios, radios } from '../../../src/ui/tokens';

export default function Agenda() {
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
          <View style={estilos.navegacion}>
            <Pressable onPress={() => moverSemana(-1)} accessibilityRole="button" accessibilityLabel="Semana anterior" style={estilos.flecha}>
              <Ionicons name="chevron-back" size={20} color={colores.oscuro} />
            </Pressable>
            <Pressable onPress={() => moverSemana(0)} accessibilityRole="button" accessibilityLabel="Volver a esta semana" style={estilos.hoy}>
              <Text style={estilos.textoHoy}>{lunes === inicioSemana(hoy) ? 'Esta semana' : 'Ir a hoy'}</Text>
            </Pressable>
            <Pressable onPress={() => moverSemana(1)} accessibilityRole="button" accessibilityLabel="Semana siguiente" style={estilos.flecha}>
              <Ionicons name="chevron-forward" size={20} color={colores.oscuro} />
            </Pressable>
          </View>
          <View style={estilos.dias}>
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
                  style={[estilos.dia, activo && estilos.diaActivo, f === hoy && !activo && estilos.diaHoy]}
                >
                  <Text style={[estilos.diaNombre, activo && estilos.blanco]}>{diaCorto(f)}</Text>
                  <Text style={[estilos.diaNumero, activo && estilos.blanco]}>{Number(f.slice(8))}</Text>
                  <View style={estilos.puntos}>
                    {d?.turnos ? <View style={[estilos.punto, { backgroundColor: activo ? colores.blanco : colores.acento }]} /> : null}
                    {d?.dosis ? <View style={[estilos.punto, { backgroundColor: activo ? colores.cianClaro : colores.secundario }]} /> : null}
                    {!carga ? <View style={[estilos.punto, { backgroundColor: 'transparent' }]} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
          <View style={estilos.leyenda}>
            <View style={[estilos.punto, { backgroundColor: colores.acento }]} />
            <Text style={estilos.textoLeyenda}>Turnos</Text>
            <View style={[estilos.punto, { backgroundColor: colores.secundario, marginLeft: 10 }]} />
            <Text style={estilos.textoLeyenda}>Dosis que vencen</Text>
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

const estilos = StyleSheet.create({
  navegacion: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  flecha: { width: 42, height: 42, borderRadius: 21, backgroundColor: colores.cianSuave, alignItems: 'center', justifyContent: 'center' },
  hoy: { paddingHorizontal: 16, height: 38, borderRadius: radios.pildora, borderWidth: 1.5, borderColor: colores.bordeCian, justifyContent: 'center' },
  textoHoy: { fontSize: 13.5, fontWeight: '800', color: colores.oscuro },
  dias: { flexDirection: 'row', gap: 4 },
  dia: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 16, backgroundColor: colores.fondo, gap: 2 },
  diaActivo: { backgroundColor: colores.secundario },
  diaHoy: { borderWidth: 1.5, borderColor: colores.primario },
  diaNombre: { fontSize: 11.5, fontWeight: '700', color: colores.gris, textTransform: 'capitalize' },
  diaNumero: { fontSize: 18, fontWeight: '900', color: colores.tinta },
  blanco: { color: colores.blanco },
  puntos: { flexDirection: 'row', gap: 3, height: 7 },
  punto: { width: 7, height: 7, borderRadius: 4 },
  leyenda: { flexDirection: 'row', alignItems: 'center', gap: 5, justifyContent: 'center' },
  textoLeyenda: { fontSize: 12, color: colores.gris },
});
