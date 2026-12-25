import { useRouter } from 'expo-router';
import { Image, View } from 'react-native';

import { AccesoRapido, Aparece, Aviso, Hoja, OpcionHoja, Separador, TituloSeccion } from '../ui';
import { Text } from '../ui/Texto';
import { ChipReserva, FilaMascota, Miniatura } from '../vet';
import { textoFranja } from '../../lib/catalogo';
import { fechaCorta, fechaDiaMes, relativo } from '../../lib/fechas';
import { fechaVigente } from '../../lib/reservas';
import { marca, vacios } from '../../ui/imagenes';
import { espacios } from '../../ui/tokens';
import { useTema } from '../../ui/tema';
import type { DatosInicio } from './cargarInicio';
import { estilosInicio as estilos } from './estilos';

/** Inicio del tutor: sus mascotas, la próxima dosis y sus turnos. */
export function VistaTutor({ datos, hoy }: { datos: DatosInicio; hoy: string }) {
  const { c } = useTema();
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
          <View className="flex-row items-center gap-[12px]">
            <Image source={marca.icono} style={estilos.logo} accessibilityIgnoresInvertColors />
            <View style={{ flex: 1 }}>
              <Text className="text-[20px] font-black text-tinta dark:text-noche-tinta">Carnet de tus mascotas</Text>
              <Text className="text-[13.5px] text-gris dark:text-noche-gris">Atendidas en {datos.clinica.nombre}</Text>
            </View>
          </View>
          {proxima ? (
            <View className="flex-row items-center gap-[12px] bg-cian-suave dark:bg-noche-suave rounded-boton p-[12px] border border-borde-cian dark:border-noche-borde">
              <Miniatura tipo={proxima.tipo} tamano={56} fondo={c.superficie} />
              <View style={{ flex: 1 }}>
                <Text className="text-[12px] font-extrabold text-oscuro dark:text-noche-marca uppercase tracking-[0.4px]">{proxima.proxima! < hoy ? 'Dosis vencida' : 'Próxima dosis'}</Text>
                <Text className="text-[16px] font-extrabold text-tinta dark:text-noche-tinta" numberOfLines={1}>
                  {proxima.mascota}: {proxima.nombre}
                </Text>
                <Text className="text-[13.5px] text-gris dark:text-noche-gris">
                  {relativo(proxima.proxima!, hoy)} · {fechaCorta(proxima.proxima)}
                </Text>
              </View>
            </View>
          ) : (
            <Text className="text-[13.5px] text-gris dark:text-noche-gris">Todas las vacunas están al día en los próximos 7 días.</Text>
          )}
        </Hoja>
      </Aparece>

      <Aparece indice={1} className="flex-row gap-[12px]">
        <AccesoRapido icono="calendar-number" titulo="Pedir turno" subtitulo="a la clínica" variante="acento" onPress={() => router.push('/reserva-nueva')} />
        <AccesoRapido icono="chatbubbles" titulo="Mis turnos" subtitulo={datos.porResponder ? `${datos.porResponder} por responder` : 'y respuestas'} onPress={() => router.push('/reservas')} />
        <AccesoRapido icono="paw" titulo="Mascotas" subtitulo={`${datos.mascotas.length} con carnet`} variante="oscuro" onPress={() => router.push('/mascotas')} />
      </Aparece>
      <Aparece indice={1} className="flex-row gap-[12px]">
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
