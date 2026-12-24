import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Linking, Platform, StyleSheet } from 'react-native';

import { FichaMascota } from '../../../src/components/mascota/FichaMascota';
import { PestanasCarnet, type Pestana } from '../../../src/components/mascota/PestanasCarnet';
import { AccesoRapido, Aparece, Aviso, BotonContorno, BotonRedondo, Cargando, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { datosClinica } from '../../../src/db/ajustes';
import { dosisDeMascota } from '../../../src/db/dosis';
import { alternarFavorito, esFavorito } from '../../../src/db/favoritos';
import { borrarMascota, guardarFotoMascota, homonimas, obtenerMascota } from '../../../src/db/mascotas';
import { reservasDeMascota } from '../../../src/db/reservas';
import { totalVisitas, visitasDeMascota } from '../../../src/db/visitas';
import { useDatos } from '../../../src/hooks/useDatos';
import { estadoCarnet } from '../../../src/lib/carnet';
import { textoEspecie } from '../../../src/lib/catalogo';
import { hoyISO } from '../../../src/lib/fechas';
import { elegirFoto, type OrigenFoto } from '../../../src/lib/foto';
import { armarMensaje, enlaceWhatsApp } from '../../../src/lib/mensajes';
import { volver } from '../../../src/lib/navegacion';
import { esPersonal } from '../../../src/lib/roles';
import { usePermiso, useSesion } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { colores, espacios } from '../../../src/ui/tokens';
import { Text } from '../../../src/components/ui/Texto';
import { useTema } from '../../../src/ui/tema';


export default function DetalleMascota() {
  const { c } = useTema();
  const { id } = useLocalSearchParams<{ id: string }>();
  const mascotaId = Number(id);
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const personal = sesion ? esPersonal(sesion.rol) : false;
  const gestiona = usePermiso('gestionarMascotas');
  const aplica = usePermiso('aplicarDosis');
  const borra = usePermiso('borrar');
  const [pestana, setPestana] = useState<Pestana>('vacunas');

  const { datos, error, recargar } = useDatos(async () => {
    const m = await obtenerMascota(db, mascotaId);
    if (!m || (sesion?.rol === 'tutor' && m.dueno_id !== sesion.duenoId)) return false as const;
    const [dosis, visitas, total, turnos, iguales, clinica, favorita] = await Promise.all([
      dosisDeMascota(db, mascotaId),
      visitasDeMascota(db, mascotaId),
      totalVisitas(db, mascotaId),
      reservasDeMascota(db, mascotaId),
      personal ? homonimas(db, m.nombre, m.id) : Promise.resolve([]),
      datosClinica(db),
      sesion ? esFavorito(db, sesion.cuentaId, mascotaId) : Promise.resolve(false),
    ]);
    return { m, dosis, visitas, total, turnos, iguales, clinica, favorita };
  }, [db, mascotaId, sesion?.rol, sesion?.duenoId, personal]);

  const hoy = hoyISO();
  const atras = () => volver(router, '/mascotas');

  if (error || datos === null) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Mascota" onAtras={atras} />}>
        {error ? (
          <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
        ) : (
          <Cargando />
        )}
      </Pantalla>
    );
  }
  if (datos === false) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Mascota" onAtras={atras} />}>
        <Aviso imagen={vacios.busqueda} titulo="No encontramos esta mascota" mensaje="Puede que se haya borrado." accion="Volver a Mascotas" onAccion={() => router.replace('/mascotas')} />
      </Pantalla>
    );
  }

  const { m, dosis, visitas, total, turnos, iguales, clinica, favorita } = datos;
  const vacunas = dosis.filter((d) => d.tipo === 'vacuna');
  const parasitos = dosis.filter((d) => d.tipo !== 'vacuna');
  const estado = estadoCarnet(dosis.filter((d) => !d.cumplida), hoy);
  const proxima = dosis.filter((d) => !d.cumplida && d.proxima).sort((a, b) => (a.proxima! < b.proxima! ? -1 : 1))[0];

  function whatsapp() {
    const texto = proxima
      ? armarMensaje(clinica.plantilla, { tutor: m.tutor, mascota: m.nombre, vacuna: proxima.nombre, fecha: proxima.proxima!, clinica: clinica.nombre })
      : `Hola ${m.tutor.split(' ')[0]}, te escribimos de ${clinica.nombre} por ${m.nombre}.`;
    const url = enlaceWhatsApp(m.telefono, texto);
    if (!url) {
      dialogos.avisar({ titulo: 'Sin teléfono', mensaje: `${m.tutor} no tiene un teléfono válido. Agrégalo en la ficha del tutor.`, tipo: 'aviso' });
      return;
    }
    Linking.openURL(url).catch(() => dialogos.avisar({ titulo: 'No se pudo abrir WhatsApp', mensaje: 'Revisa que esté instalado.', tipo: 'error' }));
  }

  async function estrella() {
    if (!sesion) return;
    const ahora = await alternarFavorito(db, sesion.cuentaId, m.id);
    recargar();
    dialogos.toast(ahora ? `${m.nombre} quedó en favoritas` : `${m.nombre} salió de favoritas`, {
      accion: 'Deshacer',
      onAccion: async () => {
        await alternarFavorito(db, sesion.cuentaId, m.id);
        recargar();
      },
    });
  }

  async function ponerFoto(origen: OrigenFoto) {
    const r = await elegirFoto(origen);
    if (r === 'sin-permiso') return dialogos.avisar({ titulo: 'Sin permiso para la cámara', mensaje: 'Actívalo en los ajustes del teléfono.', tipo: 'aviso' });
    if (!r) return;
    await guardarFotoMascota(db, m.id, r);
    dialogos.toast(`Foto de ${m.nombre} guardada`);
    recargar();
  }

  function opcionesFoto() {
    const previa = m.foto ?? null;
    dialogos.opciones(`Foto de ${m.nombre}`, [
      { icono: 'images', texto: 'Elegir de la galería', onPress: () => ponerFoto('galeria') },
      ...(Platform.OS !== 'web' ? [{ icono: 'camera' as const, texto: 'Sacar una foto', onPress: () => ponerFoto('camara') }] : []),
      ...(previa
        ? [
            {
              icono: 'trash' as const,
              texto: 'Volver a la ilustración',
              peligro: true,
              onPress: async () => {
                await guardarFotoMascota(db, m.id, null);
                recargar();
                dialogos.toast('Foto quitada', { accion: 'Deshacer', onAccion: async () => { await guardarFotoMascota(db, m.id, previa); recargar(); } });
              },
            },
          ]
        : []),
    ]);
  }

  function masOpciones() {
    dialogos.opciones(m.nombre, [
      { icono: favorita ? 'star' : 'star-outline', texto: favorita ? 'Quitar de favoritas' : 'Marcar como favorita', variante: 'acento', onPress: estrella },
      { icono: 'time', texto: 'Historial clínico', detalle: 'Dosis y visitas con filtros', onPress: () => router.push({ pathname: '/historial', params: { mascota: m.id } }) },
      { icono: 'id-card', texto: 'Ver carnet', detalle: 'PDF para compartir', onPress: () => router.push({ pathname: '/carnet/[id]', params: { id: m.id } }) },
      ...(gestiona ? [{ icono: 'camera' as const, texto: 'Cambiar foto', onPress: opcionesFoto }] : []),
      ...(gestiona ? [{ icono: 'create' as const, texto: 'Editar ficha', onPress: () => router.push({ pathname: '/mascota-form', params: { id: m.id } }) }] : []),
      ...(borra ? [{ icono: 'trash' as const, texto: 'Borrar mascota', peligro: true, onPress: borrar }] : []),
    ]);
  }

  async function borrar() {
    const ok = await dialogos.confirmar({
      titulo: `¿Borrar a ${m.nombre}?`,
      mensaje: `Se borran su carnet (${dosis.length} dosis), sus ${visitas.length} visitas y sus turnos. Esta acción no se puede deshacer.`,
      tipo: 'aviso',
      peligro: true,
      textoAceptar: 'Borrar mascota',
    });
    if (!ok) return;
    try {
      await borrarMascota(db, m.id);
      router.replace('/mascotas');
    } catch {
      dialogos.avisar({ titulo: 'No se pudo borrar', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    }
  }

  return (
    <Pantalla
      solape={36}
      encabezado={
        <EncabezadoApp
          solape={36}
          titulo={m.nombre}
          subtitulo={[textoEspecie(m.especie), m.raza].filter(Boolean).join(' · ')}
          onAtras={atras}
          acciones={
            <>
              <BotonRedondo icono={favorita ? 'star' : 'star-outline'} etiqueta={favorita ? 'Quitar de favoritas' : 'Marcar como favorita'} onPress={estrella} />
              <BotonRedondo icono="ellipsis-horizontal" etiqueta="Más opciones" onPress={masOpciones} />
            </>
          }
        />
      }
    >
      <Aparece>
        <FichaMascota m={m} estado={estado} proxima={proxima} hoy={hoy} gestiona={gestiona} personal={personal} onFoto={opcionesFoto} onWhatsapp={whatsapp} />
      </Aparece>

      {iguales.length > 0 ? (
        <Aparece indice={1}>
          <Hoja relleno={espacios.l} style={[estilos.nota, { backgroundColor: c.suave, borderColor: c.borde }]}>
            <Ionicons name="information-circle" size={22} color={c.marca} />
            <Text className="flex-1 text-[13.5px] text-profundo dark:text-noche-marca leading-[19px]">
              Dos mascotas pueden llamarse igual: también está {iguales.map((x) => `${x.nombre} (${textoEspecie(x.especie).toLowerCase()} de ${x.tutor})`).join(', ')}. Revisa el tutor antes de aplicar una dosis.
            </Text>
          </Hoja>
        </Aparece>
      ) : null}

      <Aparece indice={2} className="flex-row gap-[12px]">
        {aplica ? (
          <AccesoRapido icono="eyedrop" titulo="Aplicar" subtitulo="vacuna o dosis" onPress={() => router.push({ pathname: '/aplicar-dosis', params: { mascota: m.id } })} />
        ) : null}
        <AccesoRapido icono="share-social" titulo="Carnet" subtitulo="PDF para compartir" variante="oscuro" onPress={() => router.push({ pathname: '/carnet/[id]', params: { id: m.id } })} />
        {aplica ? (
          <AccesoRapido icono="medkit" titulo="Visita" subtitulo="consulta nueva" variante="oscuro" onPress={() => router.push({ pathname: '/visita-form', params: { mascota: m.id } })} />
        ) : (
          <AccesoRapido icono="calendar-number" titulo="Turno" subtitulo="pedir fecha" variante="acento" onPress={() => router.push({ pathname: '/reserva-nueva', params: { mascota: m.id } })} />
        )}
      </Aparece>

      <Aparece indice={3}>
        <PestanasCarnet mascotaId={m.id} pestana={pestana} onCambiar={setPestana} vacunas={vacunas} parasitos={parasitos} visitas={visitas} total={total} turnos={turnos} aplica={aplica} />
      </Aparece>

      {m.notas ? (
        <Aparece indice={4}>
          <TituloSeccion titulo="Notas" />
          <Hoja relleno={espacios.l} style={{ marginTop: espacios.m }}>
            <Text className="text-[14.5px] text-tinta dark:text-noche-tinta leading-[21px]">{m.notas}</Text>
          </Hoja>
        </Aparece>
      ) : null}

      {borra ? (
        <Aparece indice={5}>
          <BotonContorno texto="Borrar mascota" icono="trash-outline" peligro onPress={borrar} />
        </Aparece>
      ) : null}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  nota: { flexDirection: 'row', gap: espacios.m, backgroundColor: colores.cianSuave, borderWidth: 1, borderColor: colores.bordeCian },
});
