import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';

import { Aparece, Aviso, BotonRedondo, Buscador, Chips, EncabezadoApp, EsqueletoLista, Hoja, Pantalla, Pulsa, Rejilla, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { Miniatura } from '../../src/components/vet';
import { eventosHistorial } from '../../src/db/historial';
import { obtenerMascota } from '../../src/db/mascotas';
import { useDatos } from '../../src/hooks/useDatos';
import { compartirTexto } from '../../src/lib/compartir';
import { hoyISO, sumarDias } from '../../src/lib/fechas';
import { formatearMontoCorto } from '../../src/lib/format';
import { agruparPorFecha, filtrarHistorial, textoHistorial, type EventoHistorial, type FiltroHistorial } from '../../src/lib/historial';
import { volver } from '../../src/lib/navegacion';
import { filtroTutor, useSesion } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';

export default function Historial() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const params = useLocalSearchParams<{ mascota?: string }>();
  const mascotaId = params.mascota ? Number(params.mascota) : null;
  const duenoId = filtroTutor(sesion);
  const [filtro, setFiltro] = useState<FiltroHistorial>('todo');
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState<'reciente' | 'antiguo'>('reciente');
  const [refrescando, setRefrescando] = useState(false);
  const hoy = hoyISO();

  const { datos, error, recargar } = useDatos(
    async () => ({
      eventos: await eventosHistorial(db, { mascotaId, duenoId }),
      mascota: mascotaId ? await obtenerMascota(db, mascotaId) : null,
    }),
    [db, mascotaId, duenoId],
  );

  const lista = useMemo(() => filtrarHistorial(datos?.eventos ?? [], filtro, busqueda, orden), [datos, filtro, busqueda, orden]);
  const grupos = agruparPorFecha(lista, hoy, sumarDias(hoy, -1));
  const cuenta = (f: FiltroHistorial) => filtrarHistorial(datos?.eventos ?? [], f, '').length;
  const titulo = datos?.mascota ? `Historial de ${datos.mascota.nombre}` : 'Historial clínico';

  async function compartir() {
    const r = await compartirTexto(textoHistorial(lista, `${titulo} (VetCarnet)`), titulo);
    if (r === 'copiado') dialogos.toast('Historial copiado para pegar donde quieras', { tipo: 'info' });
  }

  function ordenar() {
    dialogos.opciones('Ordenar historial', [
      { icono: 'arrow-down', texto: 'Lo más reciente primero', marcada: orden === 'reciente', onPress: () => setOrden('reciente') },
      { icono: 'arrow-up', texto: 'Lo más antiguo primero', marcada: orden === 'antiguo', onPress: () => setOrden('antiguo') },
    ]);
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
          titulo={titulo}
          subtitulo={datos ? `${datos.eventos.length} ${datos.eventos.length === 1 ? 'registro' : 'registros'} entre dosis y visitas` : 'Cargando…'}
          onAtras={() => volver(router)}
          acciones={
            <>
              <BotonRedondo icono="swap-vertical" etiqueta="Ordenar" onPress={ordenar} />
              <BotonRedondo icono="share-social-outline" etiqueta="Compartir historial" onPress={compartir} />
            </>
          }
        />
      }
    >
      <Aparece>
        <Hoja style={{ gap: espacios.m }}>
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder={mascotaId ? 'Buscar producto o motivo' : 'Buscar mascota, producto o motivo'} />
          <Chips<FiltroHistorial>
            etiqueta="Tipo de registro"
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'todo', texto: `Todo · ${cuenta('todo')}`, icono: 'albums' },
              { valor: 'vacuna', texto: `Vacunas · ${cuenta('vacuna')}`, icono: 'shield-checkmark' },
              { valor: 'desparasitacion', texto: `Desparasitación · ${cuenta('desparasitacion')}`, icono: 'water' },
              { valor: 'visita', texto: `Visitas · ${cuenta('visita')}`, icono: 'medkit' },
              { valor: 'otro', texto: `Otros · ${cuenta('otro')}`, icono: 'bandage' },
            ]}
          />
        </Hoja>
      </Aparece>

      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista filas={6} />
      ) : datos.eventos.length === 0 ? (
        <Aviso imagen={vacios.visitas} titulo="Sin registros" mensaje="Las dosis aplicadas y las visitas aparecen aquí, ordenadas por fecha." />
      ) : lista.length === 0 ? (
        <Aviso
          imagen={vacios.busqueda}
          titulo="Sin resultados"
          mensaje="Ningún registro coincide con la búsqueda o el filtro."
          accion="Quitar filtros"
          iconoAccion="close-circle-outline"
          onAccion={() => {
            setBusqueda('');
            setFiltro('todo');
          }}
        />
      ) : (
        <Rejilla maximo={2}>
          {grupos.map((g, gi) => (
            <View key={g.fecha} style={{ gap: espacios.s }}>
              <Aparece indice={gi + 1}>
                <TituloSeccion titulo={g.titulo} subtitulo={`${g.items.length} ${g.items.length === 1 ? 'registro' : 'registros'}`} />
              </Aparece>
              <Aparece indice={gi + 2}>
                <Hoja relleno={espacios.m}>
                  {g.items.map((e, i) => (
                    <View key={e.id}>
                      {i > 0 ? <Separador /> : null}
                      <FilaEvento e={e} conMascota={!mascotaId} onPress={() => router.push((sesion?.rol === 'tutor' && e.tipo === 'visita' ? `/mascota/${e.mascotaId}` : e.ruta) as Href)} />
                    </View>
                  ))}
                </Hoja>
              </Aparece>
            </View>
          ))}
        </Rejilla>
      )}
    </Pantalla>
  );
}

function FilaEvento({ e, conMascota, onPress }: { e: EventoHistorial; conMascota: boolean; onPress: () => void }) {
  return (
    <Pulsa onPress={onPress} accessibilityLabel={`${e.titulo}, ${e.mascota}, ${e.detalle}`} style={estilos.fila}>
      <View style={estilos.interior}>
        {e.tipo === 'visita' ? (
          <View style={estilos.visita}>
            <Ionicons name="medkit" size={22} color={colores.blanco} />
          </View>
        ) : (
          <Miniatura tipo={e.tipo} tamano={46} />
        )}
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={estilos.titulo} numberOfLines={1}>
            {e.titulo}
          </Text>
          <Text style={estilos.detalle} numberOfLines={1}>
            {[conMascota ? e.mascota : null, e.detalle].filter(Boolean).join(' · ')}
          </Text>
        </View>
        {e.monto ? <Text style={estilos.monto}>{formatearMontoCorto(e.monto)}</Text> : <Ionicons name="chevron-forward" size={18} color={colores.gris} />}
      </View>
    </Pulsa>
  );
}

const estilos = StyleSheet.create({
  fila: { paddingVertical: espacios.s },
  interior: { flexDirection: 'row', alignItems: 'center', gap: espacios.m },
  visita: { width: 46, height: 46, borderRadius: 23, backgroundColor: colores.secundario, alignItems: 'center', justifyContent: 'center' },
  titulo: { fontSize: 15, fontWeight: '800', color: colores.tinta },
  detalle: { fontSize: 13, color: colores.gris, marginTop: 2 },
  monto: { fontSize: 14, fontWeight: '800', color: colores.exitoOscuro },
});
