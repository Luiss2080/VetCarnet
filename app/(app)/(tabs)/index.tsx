import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Image, Pressable, RefreshControl, View } from 'react-native';

import { cargarInicio } from '../../../src/components/inicio/cargarInicio';
import { estilosInicio as estilos } from '../../../src/components/inicio/estilos';
import { Pastilla } from '../../../src/components/inicio/Pastilla';
import { VistaTutor } from '../../../src/components/inicio/VistaTutor';
import { AccesoRapido, Aparece, Avatar, Aviso, BotonRedondo, Cargando, Contador, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Rejilla, Separador, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { ChipReserva, FilaDosis, FilaMascota } from '../../../src/components/vet';
import { useDatos } from '../../../src/hooks/useDatos';
import { useFotoPerfil } from '../../../src/hooks/useFotoPerfil';
import { textoFranja } from '../../../src/lib/catalogo';
import { fechaConDia, hoyISO, relativo } from '../../../src/lib/fechas';
import { saludoPorHora } from '../../../src/lib/format';
import { etiquetaRol } from '../../../src/lib/roles';
import { cerrarSesion, filtroTutor, useSesion } from '../../../src/lib/sesion';
import { marca, vacios } from '../../../src/ui/imagenes';
import { colores, espacios } from '../../../src/ui/tokens';
import { Text } from '../../../src/components/ui/Texto';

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
              <View className="flex-row items-center gap-[12px]">
                <Image source={marca.icono} style={estilos.logo} accessibilityIgnoresInvertColors />
                <View style={{ flex: 1 }}>
                  <Text className="text-[20px] font-black text-tinta dark:text-noche-tinta" numberOfLines={1}>
                    {datos.clinica.nombre}
                  </Text>
                  <Text className="text-[13.5px] text-gris dark:text-noche-gris">{fechaConDia(hoy).replace(/^./, (c) => c.toUpperCase())}</Text>
                </View>
              </View>
              <View className="flex-row items-center gap-[12px]">
                <Contador valor={deHoy.length + datos.turnosHoy.length} style={estilos.numero} accessibilityLabel={`${deHoy.length + datos.turnosHoy.length} pendientes para hoy`} />
                <Text className="text-[15px] font-bold text-gris dark:text-noche-gris leading-[20px]">
                  dosis y turnos{'\n'}para hoy
                </Text>
              </View>
              <View className="flex-row gap-[8px] flex-wrap">
                <Pastilla icono="alert-circle" color={colores.peligro} etiqueta="Vencidas" valor={vencidas.length} onPress={() => router.push('/recordatorios')} />
                <Pastilla icono="time" color={colores.aviso} etiqueta="7 días" valor={semana.length} onPress={() => router.push('/recordatorios')} />
                <Pastilla icono="mail-unread" color={colores.secundario} etiqueta="Turnos" valor={datos.porResponder} onPress={() => router.push('/reservas')} />
              </View>
            </Hoja>
          </Aparece>

          <Aparece indice={1} className="flex-row gap-[12px]">
            <AccesoRapido icono="eyedrop" titulo="Aplicar" subtitulo="vacuna o dosis" onPress={() => router.push('/aplicar-dosis')} />
            <AccesoRapido icono="paw" titulo="Mascota" subtitulo="ficha nueva" onPress={() => router.push('/mascota-form')} />
            <AccesoRapido icono="logo-whatsapp" titulo="Avisar" subtitulo="a los tutores" variante="acento" onPress={() => router.push('/recordatorios')} />
          </Aparece>
          <Aparece indice={2} className="flex-row gap-[12px]">
            <AccesoRapido icono="file-tray-full" titulo="Turnos" subtitulo="bandeja" variante="oscuro" onPress={() => router.push('/reservas')} />
            <AccesoRapido icono="stats-chart" titulo="Panel" subtitulo="de la semana" variante="oscuro" onPress={() => router.push('/panel')} />
            <AccesoRapido icono="people" titulo="Tutores" subtitulo="y contactos" variante="oscuro" onPress={() => router.push('/tutores')} />
          </Aparece>
          <Aparece indice={2} className="flex-row gap-[12px]">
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
