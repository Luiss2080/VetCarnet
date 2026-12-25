import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { Image, RefreshControl, StyleSheet, View } from 'react-native';

import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, EncabezadoApp, Hoja, Pantalla, Pulsa, Rejilla, Separador, TituloSeccion, useDialogos, VerMas } from '../../../src/components/ui';
import { FilaMascota } from '../../../src/components/vet';
import { alternarFavorito, idsFavoritos } from '../../../src/db/favoritos';
import { listarMascotas } from '../../../src/db/mascotas';
import { useDatos } from '../../../src/hooks/useDatos';
import { useTanda } from '../../../src/hooks/useTanda';
import { useTema } from '../../../src/ui/tema';
import { estadoDosis } from '../../../src/lib/carnet';
import { claveEspecie, ESPECIES, type Especie } from '../../../src/lib/catalogo';
import { hoyISO } from '../../../src/lib/fechas';
import { filtroTutor, usePermiso, useSesion } from '../../../src/lib/sesion';
import { coincide } from '../../../src/lib/texto';
import { especies as imagenes, vacios } from '../../../src/ui/imagenes';
import { useDisposicion } from '../../../src/ui/responsivo';
import { colores, espacios, radios } from '../../../src/ui/tokens';
import { Text } from '../../../src/components/ui/Texto';

type Estado = 'todas' | 'vencidas' | 'pronto' | 'favoritas';
type Orden = 'nombre' | 'proxima' | 'tutor';

export default function Mascotas() {
  const { c } = useTema();
  const db = useSQLiteContext();
  const router = useRouter();
  const sesion = useSesion();
  const gestiona = usePermiso('gestionarMascotas');
  const filtro = filtroTutor(sesion);
  const [busqueda, setBusqueda] = useState('');
  const [especie, setEspecie] = useState<Especie | null>(null);
  const [estado, setEstado] = useState<Estado>('todas');
  const [orden, setOrden] = useState<Orden>('nombre');
  const [refrescando, setRefrescando] = useState(false);
  const dialogos = useDialogos();
  const { tablet } = useDisposicion();
  const cuenta = sesion?.cuentaId ?? 0;
  const { datos, error, recargar } = useDatos(async () => {
    const [l, f] = await Promise.all([listarMascotas(db, filtro), idsFavoritos(db, cuenta)]);
    return { l, f };
  }, [db, filtro, cuenta]);
  const lista = datos?.l ?? null;
  const favoritas = datos?.f ?? new Set<number>();

  const hoy = hoyISO();
  const conEstado = useMemo(
    () => (lista ?? []).map((m) => ({ m, e: m.proxima ? estadoDosis({ proxima: m.proxima, cumplida: 0 }, hoy) : null })),
    [lista, hoy],
  );
  const presentes = ESPECIES.filter((e) => conEstado.some(({ m }) => claveEspecie(m.especie) === e.valor));
  const visibles = conEstado.filter(
    ({ m, e }) =>
      (!especie || claveEspecie(m.especie) === especie) &&
      (estado === 'todas' || (estado === 'favoritas' ? favoritas.has(m.id) : estado === 'vencidas' ? e === 'vencida' : e === 'hoy' || e === 'pronto')) &&
      coincide(busqueda, m.nombre, m.raza, m.tutor, m.telefono),
  );
  visibles.sort((a, b) =>
    orden === 'proxima'
      ? (a.m.proxima ?? '9999').localeCompare(b.m.proxima ?? '9999')
      : orden === 'tutor'
        ? a.m.tutor.localeCompare(b.m.tutor) || a.m.nombre.localeCompare(b.m.nombre)
        : 0,
  );
  const { visibles: enPantalla, quedan, verMas } = useTanda(visibles, `${busqueda}|${especie}|${estado}|${orden}`);
  const vencidas = conEstado.filter(({ e }) => e === 'vencida').length;

  function ordenar() {
    dialogos.opciones('Ordenar mascotas', [
      { icono: 'text', texto: 'Por nombre', marcada: orden === 'nombre', onPress: () => setOrden('nombre') },
      { icono: 'calendar', texto: 'Por próxima dosis', marcada: orden === 'proxima', onPress: () => setOrden('proxima') },
      ...(sesion?.rol !== 'tutor' ? [{ icono: 'people' as const, texto: 'Por tutor', marcada: orden === 'tutor', onPress: () => setOrden('tutor') }] : []),
    ]);
  }

  function acciones(id: number, nombre: string) {
    const fav = favoritas.has(id);
    dialogos.opciones(nombre, [
      { icono: fav ? 'star' : 'star-outline', texto: fav ? 'Quitar de favoritas' : 'Marcar como favorita', variante: 'acento', onPress: async () => { await alternarFavorito(db, cuenta, id); recargar(); dialogos.toast(fav ? `${nombre} salió de favoritas` : `${nombre} quedó en favoritas`, { accion: 'Deshacer', onAccion: async () => { await alternarFavorito(db, cuenta, id); recargar(); } }); } },
      { icono: 'id-card', texto: 'Ver carnet', onPress: () => router.push({ pathname: '/carnet/[id]', params: { id } }) },
      { icono: 'time', texto: 'Historial clínico', onPress: () => router.push({ pathname: '/historial', params: { mascota: id } }) },
      ...(gestiona ? [{ icono: 'eyedrop' as const, texto: 'Aplicar dosis', onPress: () => router.push({ pathname: '/aplicar-dosis', params: { mascota: id } }) }] : []),
      ...(!gestiona ? [{ icono: 'calendar-number' as const, texto: 'Pedir turno', onPress: () => router.push({ pathname: '/reserva-nueva', params: { mascota: id } }) }] : []),
    ]);
  }
  const pronto = conEstado.filter(({ e }) => e === 'hoy' || e === 'pronto').length;

  return (
    <Pantalla
      conBarraInferior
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
          titulo={sesion?.rol === 'tutor' ? 'Mis mascotas' : 'Mascotas'}
          subtitulo={lista ? `${lista.length} ${lista.length === 1 ? 'paciente' : 'pacientes'} con carnet` : 'Cargando…'}
          acciones={
            gestiona ? (
              <>
                <BotonRedondo icono="people-outline" etiqueta="Tutores" onPress={() => router.push('/tutores')} />
                <BotonRedondo icono="add" etiqueta="Nueva mascota" onPress={() => router.push('/mascota-form')} />
              </>
            ) : null
          }
        />
      }
    >
      <Aparece>
        <Hoja style={{ gap: espacios.m }}>
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder={sesion?.rol === 'tutor' ? 'Buscar por nombre o raza' : 'Buscar por mascota, tutor o teléfono'} />
          <View className="flex-row flex-wrap gap-[8px]" accessibilityRole="radiogroup" accessibilityLabel="Estado del carnet">
            {(
              [
                ['todas', `Todas · ${lista?.length ?? 0}`],
                ['vencidas', `Vencidas · ${vencidas}`],
                ['pronto', `Por vencer · ${pronto}`],
                ['favoritas', `Favoritas · ${favoritas.size}`],
              ] as const
            ).map(([v, t]) => (
              <Pulsa
                key={v}
                accessibilityRole="radio"
                accessibilityState={{ selected: estado === v }}
                onPress={() => setEstado(v)}
                style={[estilos.filtro, { backgroundColor: c.superficie, borderColor: c.linea }, estado === v && (v === 'vencidas' ? estilos.filtroPeligro : estilos.filtroActivo)]}
              >
                <Text className={`text-[13px] font-bold ${estado === v ? 'text-white' : 'text-tinta dark:text-noche-tinta'}`}>{t}</Text>
              </Pulsa>
            ))}
          </View>
          {presentes.length > 1 ? (
            <View className="flex-row flex-wrap gap-[8px]" accessibilityRole="radiogroup" accessibilityLabel="Especie">
              {presentes.map((e) => {
                const activa = especie === e.valor;
                return (
                  <Pulsa
                    key={e.valor}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: activa }}
                    accessibilityLabel={e.plural}
                    onPress={() => setEspecie(activa ? null : e.valor)}
                    className={`rounded-pildora border-[1.5px] py-[4px] pl-[4px] pr-[12px] ${activa ? 'border-secundario bg-cian-suave dark:bg-noche-suave' : 'border-linea dark:border-noche-linea bg-white dark:bg-noche-superficie'}`}
                  >
                    <View className="flex-row items-center gap-[6px]">
                      <Image source={imagenes[e.valor]} style={estilos.imagenEspecie} resizeMode="contain" />
                      <Text className="text-[13px] font-bold text-tinta dark:text-noche-tinta" style={activa && { color: c.marca }}>{e.plural}</Text>
                    </View>
                  </Pulsa>
                );
              })}
            </View>
          ) : null}
        </Hoja>
      </Aparece>

      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !lista ? (
        <Cargando />
      ) : lista.length === 0 ? (
        <Aparece indice={1}>
          <Aviso
            imagen={vacios.mascotas}
            titulo="Todavía no hay mascotas"
            mensaje={gestiona ? 'Carga la ficha del primer paciente con su tutor; después ya puedes aplicarle vacunas.' : 'Cuando la clínica cargue la ficha de tu mascota, la vas a ver aquí.'}
            accion={gestiona ? 'Agregar mascota' : undefined}
            iconoAccion="add-circle-outline"
            onAccion={() => router.push('/mascota-form')}
          />
        </Aparece>
      ) : visibles.length === 0 ? (
        <Aparece indice={1}>
          <Aviso
            imagen={vacios.busqueda}
            titulo="Sin resultados"
            mensaje="Ninguna mascota coincide con la búsqueda o el filtro."
            accion="Quitar filtros"
            iconoAccion="close-circle-outline"
            onAccion={() => {
              setBusqueda('');
              setEspecie(null);
              setEstado('todas');
            }}
          />
        </Aparece>
      ) : (
        <>
          <Aparece indice={1}>
            <TituloSeccion
              titulo={`${visibles.length} ${visibles.length === 1 ? 'mascota' : 'mascotas'}`}
              subtitulo={`${orden === 'nombre' ? 'Por nombre' : orden === 'proxima' ? 'Por próxima dosis' : 'Por tutor'}`}
              accion="Ordenar"
              onAccion={ordenar}
            />
          </Aparece>
          {tablet ? (
            <Rejilla maximo={2} separacion={espacios.m}>
              {enPantalla.map(({ m }, i) => (
                <Aparece key={m.id} indice={i + 2}>
                  <Hoja relleno={espacios.s} style={{ paddingHorizontal: espacios.l }}>
                    <FilaMascota m={m} conTutor={sesion?.rol !== 'tutor'} favorita={favoritas.has(m.id)} onLongPress={() => acciones(m.id, m.nombre)} onPress={() => router.push({ pathname: '/mascota/[id]', params: { id: m.id } })} />
                  </Hoja>
                </Aparece>
              ))}
            </Rejilla>
          ) : (
            <Aparece indice={2}>
              <Hoja relleno={espacios.m}>
                {enPantalla.map(({ m }, i) => (
                  <Aparece key={m.id} indice={i}>
                    {i > 0 ? <Separador /> : null}
                    <FilaMascota m={m} conTutor={sesion?.rol !== 'tutor'} favorita={favoritas.has(m.id)} onLongPress={() => acciones(m.id, m.nombre)} onPress={() => router.push({ pathname: '/mascota/[id]', params: { id: m.id } })} />
                  </Aparece>
                ))}
              </Hoja>
            </Aparece>
          )}
          <VerMas quedan={quedan} onPress={verMas} cosa="mascotas" />
        </>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  filtro: { minHeight: 36, paddingHorizontal: 12, borderRadius: radios.pildora, borderWidth: 1.5, borderColor: colores.linea, justifyContent: 'center', backgroundColor: colores.blanco },
  filtroActivo: { backgroundColor: colores.secundario, borderColor: colores.secundario },
  filtroPeligro: { backgroundColor: colores.peligro, borderColor: colores.peligro },
  imagenEspecie: { width: 30, height: 30 },
});
