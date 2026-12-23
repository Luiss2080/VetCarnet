import { Ionicons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';

import { AccionesFila, Aparece, Aviso, BotonRedondo, Chips, Deslizable, EncabezadoApp, EsqueletoLista, Hoja, Pantalla, Pulsa, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { destinatarios, listarAvisos, marcarLeido, marcarTodosLeidos, ocultarAviso, restaurarAviso, sincronizarAvisos, type Aviso as AvisoApp } from '../../src/db/avisos';
import { useDatos } from '../../src/hooks/useDatos';
import { hoyISO, sumarDias } from '../../src/lib/fechas';
import { agruparPorFecha } from '../../src/lib/historial';
import { volver } from '../../src/lib/navegacion';
import { usePreferencias } from '../../src/lib/preferencias';
import { useSesion } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';

type Filtro = 'todos' | 'no-leidos' | 'dosis' | 'turno' | 'reclamo';

const ICONOS: Record<string, keyof typeof Ionicons.glyphMap> = { dosis: 'medkit', turno: 'calendar', reclamo: 'chatbox-ellipses' };

export default function Notificaciones() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const { avisosApp } = usePreferencias();
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [refrescando, setRefrescando] = useState(false);
  const para = sesion ? destinatarios(sesion) : [];
  const hoy = hoyISO();

  const { datos, error, recargar } = useDatos(async () => {
    if (avisosApp) await sincronizarAvisos(db, hoy);
    return listarAvisos(db, para);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, para.join(), avisosApp, hoy]);

  const lista = (datos ?? []).filter((a) => (filtro === 'todos' ? true : filtro === 'no-leidos' ? a.leido === 0 : a.tipo === filtro));
  const noLeidos = (datos ?? []).filter((a) => a.leido === 0).length;
  const grupos = agruparPorFecha(lista.map((a) => ({ ...a, fecha: a.creado.slice(0, 10) })), hoy, sumarDias(hoy, -1));

  async function abrir(a: AvisoApp) {
    if (!a.leido) await marcarLeido(db, a.id);
    if (a.ruta) router.push(a.ruta as Href);
    else recargar();
  }

  async function alternarLeido(a: AvisoApp) {
    await marcarLeido(db, a.id, !a.leido);
    dialogos.toast(a.leido ? 'Marcado como no leído' : 'Marcado como leído', { tipo: 'info' });
    recargar();
  }

  async function quitar(a: AvisoApp) {
    const previo = await ocultarAviso(db, a.id);
    recargar();
    dialogos.toast('Aviso borrado', {
      accion: 'Deshacer',
      onAccion: async () => {
        await restaurarAviso(db, a.id, previo);
        recargar();
      },
    });
  }

  async function todos() {
    await marcarTodosLeidos(db, para);
    dialogos.toast('Todos los avisos quedaron leídos');
    recargar();
  }

  function opciones() {
    dialogos.opciones('Avisos', [
      { icono: 'checkmark-done', texto: 'Marcar todos como leídos', detalle: noLeidos ? `${noLeidos} sin leer` : 'No hay avisos sin leer', onPress: todos },
      { icono: 'options', texto: 'Preferencias de avisos', detalle: 'Activar o apagar los avisos dentro de la app', onPress: () => router.push('/preferencias') },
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
          titulo="Avisos"
          subtitulo={datos ? (noLeidos ? `${noLeidos} sin leer` : 'Estás al día') : 'Cargando…'}
          onAtras={() => volver(router)}
          acciones={
            <>
              <BotonRedondo icono="checkmark-done" etiqueta="Marcar todos como leídos" onPress={todos} />
              <BotonRedondo icono="ellipsis-horizontal" etiqueta="Más opciones" onPress={opciones} />
            </>
          }
        />
      }
    >
      <Aparece>
        <Hoja>
          <Chips<Filtro>
            etiqueta="Filtrar avisos"
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'todos', texto: 'Todos', icono: 'albums' },
              { valor: 'no-leidos', texto: `Sin leer${noLeidos ? ` (${noLeidos})` : ''}`, icono: 'mail-unread' },
              { valor: 'dosis', texto: 'Dosis', icono: 'medkit' },
              { valor: 'turno', texto: 'Turnos', icono: 'calendar' },
              { valor: 'reclamo', texto: 'Reclamos', icono: 'chatbox-ellipses' },
            ]}
          />
        </Hoja>
      </Aparece>

      {!avisosApp ? (
        <Aparece indice={1}>
          <Aviso icono="notifications-off" titulo="Avisos apagados" mensaje="Encendiste el silencio en Preferencias: no se agregan avisos nuevos." accion="Ir a Preferencias" iconoAccion="options" onAccion={() => router.push('/preferencias')} />
        </Aparece>
      ) : null}

      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista filas={5} />
      ) : lista.length === 0 ? (
        <Aparece indice={1}>
          <Aviso imagen={vacios.notificaciones} titulo={filtro === 'todos' ? 'Sin avisos' : 'Nada en este filtro'} mensaje="Aquí vas a ver las dosis por vencer, los turnos y las respuestas a tus reclamos." />
        </Aparece>
      ) : (
        grupos.map((g, gi) => (
          <View key={g.fecha} style={{ gap: espacios.s }}>
            <Aparece indice={gi + 1}>
              <TituloSeccion titulo={g.titulo} subtitulo={`${g.items.length} ${g.items.length === 1 ? 'aviso' : 'avisos'}`} />
            </Aparece>
            <Aparece indice={gi + 2}>
              <Hoja relleno={espacios.s}>
                {g.items.map((a, i) => (
                  <View key={a.id}>
                    {i > 0 ? <Separador /> : null}
                    <Deslizable
                      izquierda={{ icono: a.leido ? 'mail-unread' : 'mail-open', texto: a.leido ? 'No leído' : 'Leído', color: colores.secundario, onPress: () => alternarLeido(a) }}
                      derecha={{ icono: 'trash', texto: 'Borrar', color: colores.peligro, onPress: () => quitar(a) }}
                    >
                      <FilaAviso a={a} onPress={() => abrir(a)} onLeido={() => alternarLeido(a)} onBorrar={() => quitar(a)} />
                    </Deslizable>
                  </View>
                ))}
              </Hoja>
            </Aparece>
          </View>
        ))
      )}
      {datos && lista.length > 0 ? <Text style={estilos.ayuda}>Desliza un aviso a la derecha para marcarlo y a la izquierda para borrarlo.</Text> : null}
    </Pantalla>
  );
}

function FilaAviso({ a, onPress, onLeido, onBorrar }: { a: AvisoApp; onPress: () => void; onLeido: () => void; onBorrar: () => void }) {
  const hora = new Date(a.creado);
  return (
    <View style={estilos.interior}>
      <Pulsa onPress={onPress} accessibilityLabel={`${a.leido ? '' : 'Sin leer. '}${a.titulo}. ${a.mensaje}`} style={estilos.fila}>
        <View style={estilos.interior}>
        <View style={[estilos.icono, !a.leido && estilos.iconoNuevo]}>
          <Ionicons name={ICONOS[a.tipo] ?? 'notifications'} size={20} color={a.leido ? colores.gris : colores.blanco} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[estilos.titulo, !a.leido && { fontWeight: '900' }]} numberOfLines={2}>
            {a.titulo}
          </Text>
          <Text style={estilos.mensaje} numberOfLines={2}>
            {a.mensaje}
          </Text>
          <Text style={estilos.hora}>{`${String(hora.getHours()).padStart(2, '0')}:${String(hora.getMinutes()).padStart(2, '0')}`}</Text>
        </View>
          {!a.leido ? <View style={estilos.punto} /> : null}
        </View>
      </Pulsa>
      <AccionesFila
          acciones={[
            { icono: a.leido ? 'mail-unread-outline' : 'mail-open-outline', texto: a.leido ? 'Marcar como no leído' : 'Marcar como leído', color: colores.secundario, onPress: onLeido },
            { icono: 'trash-outline', texto: 'Borrar aviso', color: colores.peligro, onPress: onBorrar },
          ]}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: { flex: 1, paddingVertical: espacios.m, paddingHorizontal: espacios.s },
  interior: { flexDirection: 'row', alignItems: 'center', gap: espacios.m, paddingRight: espacios.xs },
  icono: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colores.fondo },
  iconoNuevo: { backgroundColor: colores.secundario },
  titulo: { fontSize: 15, fontWeight: '700', color: colores.tinta },
  mensaje: { fontSize: 13, color: colores.gris, marginTop: 2 },
  hora: { fontSize: 11.5, color: '#94A3B8', marginTop: 3 },
  punto: { width: 10, height: 10, borderRadius: 5, backgroundColor: colores.acento },
  ayuda: { textAlign: 'center', fontSize: 12, color: colores.gris },
});
