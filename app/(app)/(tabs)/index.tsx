import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSQLiteContext, type SQLiteDatabase } from 'expo-sqlite';
import { useState } from 'react';
import { Image, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import {
  AccesoRapido,
  Aparece,
  Avatar,
  Aviso,
  BotonRedondo,
  Cargando,
  Contador,
  EncabezadoApp,
  Hoja,
  OpcionHoja,
  Pantalla,
  Rejilla,
  Separador,
  TituloSeccion,
  useDialogos,
} from '../../../src/components/ui';
import { ChipReserva, FilaDosis, FilaMascota, Miniatura } from '../../../src/components/vet';
import { datosClinica } from '../../../src/db/ajustes';
import { contarNoLeidos, destinatarios, sincronizarAvisos } from '../../../src/db/avisos';
import { idsFavoritos } from '../../../src/db/favoritos';
import { dosisPendientes, ultimasAplicaciones } from '../../../src/db/dosis';
import { listarMascotas } from '../../../src/db/mascotas';
import { contarPendientes, turnosEntre } from '../../../src/db/reservas';
import { useDatos } from '../../../src/hooks/useDatos';
import { useFotoPerfil } from '../../../src/hooks/useFotoPerfil';
import { preferenciasActuales } from '../../../src/lib/preferencias';
import { textoFranja } from '../../../src/lib/catalogo';
import { fechaConDia, fechaCorta, fechaDiaMes, hoyISO, relativo, sumarDias } from '../../../src/lib/fechas';
import { fechaVigente } from '../../../src/lib/reservas';
import { saludoPorHora } from '../../../src/lib/format';
import { etiquetaRol } from '../../../src/lib/roles';
import { cerrarSesion, filtroTutor, useSesion, type Sesion } from '../../../src/lib/sesion';
import { marca, vacios } from '../../../src/ui/imagenes';
import { colores, espacios } from '../../../src/ui/tokens';

async function cargarInicio(db: SQLiteDatabase, filtro: number | null, hoy: string, sesion: Sesion | null) {
  const para = sesion ? destinatarios(sesion) : [];
  if (preferenciasActuales().avisosApp) await sincronizarAvisos(db, hoy).catch(() => undefined);
  const [clinica, mascotas, pendientes, ultimas, turnosHoy, porResponder, proximosTurnos, noLeidos, favoritas] = await Promise.all([
    datosClinica(db),
    listarMascotas(db, filtro),
    dosisPendientes(db, { hasta: sumarDias(hoy, 7), duenoId: filtro }),
    ultimasAplicaciones(db, 4, filtro),
    turnosEntre(db, hoy, hoy, filtro),
    contarPendientes(db, filtro),
    turnosEntre(db, hoy, sumarDias(hoy, 30), filtro),
    para.length ? contarNoLeidos(db, para) : Promise.resolve(0),
    sesion ? idsFavoritos(db, sesion.cuentaId) : Promise.resolve(new Set<number>()),
  ]);
  return { clinica, mascotas, pendientes, ultimas, turnosHoy, porResponder, proximosTurnos, noLeidos, favoritas: mascotas.filter((m) => favoritas.has(m.id)) };
}

export default function Inicio() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const tutor = sesion?.rol === 'tutor';
  const filtro = filtroTutor(sesion);
  const hoy = hoyISO();

  const foto = useFotoPerfil();
  const [refrescando, setRefrescando] = useState(false);
  const { datos, error, recargar } = useDatos(() => cargarInicio(db, filtro, hoy, sesion), [db, filtro, hoy, sesion]);

  async function salir() {
    const ok = await dialogos.confirmar({ titulo: '¿Cerrar sesión?', mensaje: 'Los datos quedan guardados en este teléfono.', icono: 'log-out-outline' });
    if (ok) await cerrarSesion();
  }

  const nombre = sesion?.nombre ?? '';
  const vencidas = datos?.pendientes.filter((d) => d.proxima! < hoy) ?? [];
  const deHoy = datos?.pendientes.filter((d) => d.proxima === hoy) ?? [];
  const semana = datos?.pendientes.filter((d) => d.proxima! > hoy) ?? [];
  const sinMascotas = datos !== null && datos.mascotas.length === 0;

  return (
    <Pantalla
      conBarraInferior
      solape={36}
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
          solape={36}
          izquierda={
            <Pressable onPress={() => router.push('/perfil')} accessibilityRole="button" accessibilityLabel="Mi perfil">
              <Avatar nombre={nombre || '?'} foto={foto} tamano={52} claro />
            </Pressable>
          }
          antetitulo={`${saludoPorHora(new Date().getHours())} · @${sesion?.usuario ?? ''}`}
          titulo={nombre.replace(/^(Dra?\.)\s+/, '$1 ')}
          subtitulo={sesion ? (sesion.rol === 'veterinario' ? datos?.clinica.nombre ?? etiquetaRol(sesion.rol) : `${etiquetaRol(sesion.rol)} · ${datos?.clinica.nombre ?? ''}`) : undefined}
          acciones={
            <>
              <BotonRedondo icono="notifications-outline" etiqueta="Avisos" contador={datos?.noLeidos} onPress={() => router.push('/notificaciones')} />
              <BotonRedondo icono="log-out-outline" etiqueta="Cerrar sesión" onPress={salir} />
            </>
          }
        />
      }
    >
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Revisa el espacio del teléfono e inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <Cargando />
      ) : tutor ? (
        <VistaTutor datos={datos} hoy={hoy} />
      ) : (
        <>
          <Aparece>
            <Hoja acento relleno={espacios.xl} style={{ gap: espacios.m }}>
              <View style={estilos.filaMarca}>
                <Image source={marca.icono} style={estilos.logo} accessibilityIgnoresInvertColors />
                <View style={{ flex: 1 }}>
                  <Text style={estilos.app} numberOfLines={1}>
                    {datos.clinica.nombre}
                  </Text>
                  <Text style={estilos.gris}>{fechaConDia(hoy).replace(/^./, (c) => c.toUpperCase())}</Text>
                </View>
              </View>
              <View style={estilos.filaNumero}>
                <Contador valor={deHoy.length + datos.turnosHoy.length} style={estilos.numero} accessibilityLabel={`${deHoy.length + datos.turnosHoy.length} pendientes para hoy`} />
                <Text style={estilos.numeroTexto}>
                  dosis y turnos{'\n'}para hoy
                </Text>
              </View>
              <View style={estilos.pildoras}>
                <Pastilla icono="alert-circle" color={colores.peligro} etiqueta="Vencidas" valor={vencidas.length} onPress={() => router.push('/recordatorios')} />
                <Pastilla icono="time" color={colores.aviso} etiqueta="7 días" valor={semana.length} onPress={() => router.push('/recordatorios')} />
                <Pastilla icono="mail-unread" color={colores.secundario} etiqueta="Turnos" valor={datos.porResponder} onPress={() => router.push('/reservas')} />
              </View>
            </Hoja>
          </Aparece>

          <Aparece indice={1} style={estilos.accesos}>
            <AccesoRapido icono="eyedrop" titulo="Aplicar" subtitulo="vacuna o dosis" onPress={() => router.push('/aplicar-dosis')} />
            <AccesoRapido icono="paw" titulo="Mascota" subtitulo="ficha nueva" onPress={() => router.push('/mascota-form')} />
            <AccesoRapido icono="logo-whatsapp" titulo="Avisar" subtitulo="a los tutores" variante="acento" onPress={() => router.push('/recordatorios')} />
          </Aparece>
          <Aparece indice={2} style={estilos.accesos}>
            <AccesoRapido icono="file-tray-full" titulo="Turnos" subtitulo="bandeja" variante="oscuro" onPress={() => router.push('/reservas')} />
            <AccesoRapido icono="stats-chart" titulo="Panel" subtitulo="de la semana" variante="oscuro" onPress={() => router.push('/panel')} />
            <AccesoRapido icono="people" titulo="Tutores" subtitulo="y contactos" variante="oscuro" onPress={() => router.push('/tutores')} />
          </Aparece>
          <Aparece indice={2} style={estilos.accesos}>
            <AccesoRapido icono="bar-chart" titulo="Estadísticas" subtitulo="con gráficos" onPress={() => router.push('/estadisticas')} />
            <AccesoRapido icono="time" titulo="Historial" subtitulo="clínico" onPress={() => router.push('/historial')} />
            <AccesoRapido icono="help-buoy" titulo="Ayuda" subtitulo="y reclamos" variante="acento" onPress={() => router.push('/ayuda')} />
          </Aparece>
          {datos.favoritas.length ? (
            <>
              <Aparece indice={3}>
                <TituloSeccion titulo="Favoritas" subtitulo="Tus pacientes con estrella" icono="star" accion="Ver todas" onAccion={() => router.push('/favoritos')} />
              </Aparece>
              <Aparece indice={3}>
                <Rejilla maximo={2} separacion={espacios.m}>
                  {datos.favoritas.slice(0, 4).map((m) => (
                    <Hoja key={m.id} relleno={espacios.s}>
                      <View style={{ paddingHorizontal: espacios.s }}>
                        <FilaMascota m={m} onPress={() => router.push({ pathname: '/mascota/[id]', params: { id: m.id } })} />
                      </View>
                    </Hoja>
                  ))}
                </Rejilla>
              </Aparece>
            </>
          ) : null}

          {sinMascotas ? (
            <Aparece indice={3}>
              <Aviso
                imagen={vacios.mascotas}
                titulo="¡Bienvenida a VetCarnet!"
                mensaje="Empieza cargando la ficha de tu primer paciente; después le aplicas su vacuna y la app te avisa cuándo toca el refuerzo."
                accion="Agregar mi primera mascota"
                iconoAccion="add-circle-outline"
                onAccion={() => router.push('/mascota-form')}
              />
            </Aparece>
          ) : (
            <>
              <Aparece indice={3}>
                <TituloSeccion titulo="Turnos de hoy" subtitulo={`${datos.turnosHoy.length} en la agenda`} icono="today" accion="Agenda" onAccion={() => router.push('/agenda')} />
              </Aparece>
              <Aparece indice={4}>
                <Hoja relleno={espacios.m}>
                  {datos.turnosHoy.length === 0 ? (
                    <OpcionHoja icono="calendar-clear-outline" texto="Sin turnos para hoy" detalle="Los pedidos nuevos aparecen en la bandeja de turnos" variante="oscuro" />
                  ) : (
                    datos.turnosHoy.map((t, i) => (
                      <View key={t.id}>
                        {i > 0 ? <Separador /> : null}
                        <OpcionHoja
                          icono="calendar"
                          texto={t.mascota}
                          detalle={`${t.tutor} · ${textoFranja(t.franja)}${t.motivo ? ` · ${t.motivo}` : ''}`}
                          onPress={() => router.push({ pathname: '/reserva/[id]', params: { id: t.id } })}
                          derecha={<ChipReserva estado={t.estado} />}
                        />
                      </View>
                    ))
                  )}
                </Hoja>
              </Aparece>

              <Aparece indice={5}>
                <TituloSeccion titulo="Próximas dosis" subtitulo="Vencidas y de los próximos 7 días" accion="Ver todas" onAccion={() => router.push('/recordatorios')} />
              </Aparece>
              <Aparece indice={6}>
                <Hoja relleno={espacios.m}>
                  {datos.pendientes.length === 0 ? (
                    <Aviso plano imagen={vacios.alDia} titulo="Todo al día" mensaje="Ninguna dosis vence en los próximos 7 días." />
                  ) : (
                    datos.pendientes.slice(0, 5).map((d, i) => (
                      <View key={d.id}>
                        {i > 0 ? <Separador /> : null}
                        <FilaDosis d={d} titulo={`${d.mascota} · ${relativo(d.proxima!, hoy)}`} onPress={() => router.push({ pathname: '/mascota/[id]', params: { id: d.mascota_id } })} />
                      </View>
                    ))
                  )}
                </Hoja>
              </Aparece>

              <Aparece indice={7}>
                <TituloSeccion titulo="Últimas aplicaciones" accion="Mascotas" onAccion={() => router.push('/mascotas')} />
              </Aparece>
              <Aparece indice={8}>
                <Hoja relleno={espacios.m}>
                  {datos.ultimas.length === 0 ? (
                    <Aviso plano imagen={vacios.carnet} mensaje="Todavía no se aplicó ninguna dosis. Usa el botón «Aplicar» de abajo." />
                  ) : (
                    datos.ultimas.map((d, i) => (
                      <View key={d.id}>
                        {i > 0 ? <Separador /> : null}
                        <FilaDosis d={d} titulo={`${d.mascota} · ${d.tutor}`} onPress={() => router.push({ pathname: '/dosis/[id]', params: { id: d.id } })} />
                      </View>
                    ))
                  )}
                </Hoja>
              </Aparece>
            </>
          )}
        </>
      )}
    </Pantalla>
  );
}

function Pastilla({ icono, color, etiqueta, valor, onPress }: { icono: keyof typeof Ionicons.glyphMap; color: string; etiqueta: string; valor: number; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${etiqueta}: ${valor}`} style={({ pressed }) => [estilos.pildora, pressed && { opacity: 0.8 }]}>
      <Ionicons name={icono} size={20} color={color} />
      <View>
        <Text style={estilos.pildoraEtiqueta}>{etiqueta}</Text>
        <Text style={estilos.pildoraValor}>{valor}</Text>
      </View>
    </Pressable>
  );
}

type Datos = Awaited<ReturnType<typeof cargarInicio>>;

/** Inicio del tutor: sus mascotas, la próxima dosis y sus turnos. */
function VistaTutor({ datos, hoy }: { datos: Datos; hoy: string }) {
  const router = useRouter();
  const proxima = datos.pendientes[0];
  if (datos.mascotas.length === 0) {
    return (
      <Aparece>
        <Aviso
          imagen={vacios.mascotas}
          titulo="Todavía no hay mascotas"
          mensaje={`Cuando ${datos.clinica.nombre} cargue la ficha de tu mascota, vas a ver aquí su carnet de vacunas.`}
        />
      </Aparece>
    );
  }
  return (
    <>
      <Aparece>
        <Hoja acento relleno={espacios.xl} style={{ gap: espacios.m }}>
          <View style={estilos.filaMarca}>
            <Image source={marca.icono} style={estilos.logo} accessibilityIgnoresInvertColors />
            <View style={{ flex: 1 }}>
              <Text style={estilos.app}>Carnet de tus mascotas</Text>
              <Text style={estilos.gris}>Atendidas en {datos.clinica.nombre}</Text>
            </View>
          </View>
          {proxima ? (
            <View style={estilos.proxima}>
              <Miniatura tipo={proxima.tipo} tamano={56} fondo={colores.blanco} />
              <View style={{ flex: 1 }}>
                <Text style={estilos.proximaEtiqueta}>{proxima.proxima! < hoy ? 'Dosis vencida' : 'Próxima dosis'}</Text>
                <Text style={estilos.proximaTitulo} numberOfLines={1}>
                  {proxima.mascota}: {proxima.nombre}
                </Text>
                <Text style={estilos.gris}>
                  {relativo(proxima.proxima!, hoy)} · {fechaCorta(proxima.proxima)}
                </Text>
              </View>
            </View>
          ) : (
            <Text style={estilos.gris}>Todas las vacunas están al día en los próximos 7 días.</Text>
          )}
        </Hoja>
      </Aparece>

      <Aparece indice={1} style={estilos.accesos}>
        <AccesoRapido icono="calendar-number" titulo="Pedir turno" subtitulo="a la clínica" variante="acento" onPress={() => router.push('/reserva-nueva')} />
        <AccesoRapido icono="chatbubbles" titulo="Mis turnos" subtitulo={datos.porResponder ? `${datos.porResponder} por responder` : 'y respuestas'} onPress={() => router.push('/reservas')} />
        <AccesoRapido icono="paw" titulo="Mascotas" subtitulo={`${datos.mascotas.length} con carnet`} variante="oscuro" onPress={() => router.push('/mascotas')} />
      </Aparece>
      <Aparece indice={1} style={estilos.accesos}>
        <AccesoRapido icono="time" titulo="Historial" subtitulo="de vacunas" onPress={() => router.push('/historial')} />
        <AccesoRapido icono="bar-chart" titulo="Resumen" subtitulo="con gráficos" variante="oscuro" onPress={() => router.push('/estadisticas')} />
        <AccesoRapido icono="help-buoy" titulo="Ayuda" subtitulo="y reclamos" variante="acento" onPress={() => router.push('/ayuda')} />
      </Aparece>

      <Aparece indice={2}>
        <TituloSeccion titulo="Mis mascotas" subtitulo="Toca una para ver su carnet" icono="paw" />
      </Aparece>
      <Aparece indice={3}>
        <Hoja relleno={espacios.m}>
          {datos.mascotas.map((m, i) => (
            <View key={m.id}>
              {i > 0 ? <Separador /> : null}
              <FilaMascota m={m} conTutor={false} onPress={() => router.push({ pathname: '/mascota/[id]', params: { id: m.id } })} />
            </View>
          ))}
        </Hoja>
      </Aparece>

      <Aparece indice={4}>
        <TituloSeccion titulo="Próximos turnos" accion="Ver todos" onAccion={() => router.push('/reservas')} />
      </Aparece>
      <Aparece indice={5}>
        <Hoja relleno={espacios.m}>
          {datos.proximosTurnos.length === 0 ? (
            <Aviso plano imagen={vacios.reservas} mensaje="No tienes turnos pedidos. Pide uno con el botón del centro." />
          ) : (
            datos.proximosTurnos.slice(0, 4).map((t, i) => (
              <View key={t.id}>
                {i > 0 ? <Separador /> : null}
                <OpcionHoja
                  icono="calendar"
                  texto={`${fechaDiaMes(fechaVigente(t))} · ${t.mascota}`}
                  detalle={textoFranja(t.franja)}
                  onPress={() => router.push({ pathname: '/reserva/[id]', params: { id: t.id } })}
                  derecha={<ChipReserva estado={t.estado} />}
                />
              </View>
            ))
          )}
        </Hoja>
      </Aparece>
    </>
  );
}

const estilos = StyleSheet.create({
  filaMarca: { flexDirection: 'row', alignItems: 'center', gap: espacios.m },
  logo: { width: 56, height: 56, borderRadius: 16 },
  app: { fontSize: 20, fontWeight: '900', color: colores.tinta },
  gris: { fontSize: 13.5, color: colores.gris },
  filaNumero: { flexDirection: 'row', alignItems: 'center', gap: espacios.m },
  numero: { fontSize: 52, fontWeight: '900', color: colores.tinta, letterSpacing: -1 },
  numeroTexto: { fontSize: 15, fontWeight: '700', color: colores.gris, lineHeight: 20 },
  pildoras: { flexDirection: 'row', gap: espacios.s, flexWrap: 'wrap' },
  pildora: { flexGrow: 1, flexBasis: 90, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colores.fondo, borderRadius: 999, paddingVertical: 9, paddingHorizontal: 12 },
  pildoraEtiqueta: { fontSize: 12, color: colores.gris },
  pildoraValor: { fontSize: 15, fontWeight: '800', color: colores.tinta },
  accesos: { flexDirection: 'row', gap: espacios.m },
  proxima: { flexDirection: 'row', alignItems: 'center', gap: espacios.m, backgroundColor: colores.cianSuave, borderRadius: 18, padding: espacios.m, borderWidth: 1, borderColor: colores.bordeCian },
  proximaEtiqueta: { fontSize: 12, fontWeight: '800', color: colores.oscuro, textTransform: 'uppercase', letterSpacing: 0.4 },
  proximaTitulo: { fontSize: 16, fontWeight: '800', color: colores.tinta },
});
