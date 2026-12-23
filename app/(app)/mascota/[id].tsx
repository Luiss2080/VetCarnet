import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  AccesoRapido,
  Aparece,
  Aviso,
  BotonContorno,
  BotonRedondo,
  Cargando,
  Chip,
  Chips,
  EncabezadoApp,
  Hoja,
  OpcionHoja,
  Pantalla,
  Separador,
  TituloSeccion,
  useDialogos,
} from '../../../src/components/ui';
import { ChipEstado, ChipReserva, FilaDosis, Miniatura } from '../../../src/components/vet';
import { datosClinica } from '../../../src/db/ajustes';
import { dosisDeMascota } from '../../../src/db/dosis';
import { alternarFavorito, esFavorito } from '../../../src/db/favoritos';
import { borrarMascota, guardarFotoMascota, homonimas, obtenerMascota } from '../../../src/db/mascotas';
import { reservasDeMascota } from '../../../src/db/reservas';
import { totalVisitas, visitasDeMascota } from '../../../src/db/visitas';
import { useDatos } from '../../../src/hooks/useDatos';
import { estadoCarnet } from '../../../src/lib/carnet';
import { textoEspecie, textoFranja, textoSexo } from '../../../src/lib/catalogo';
import { edad, fechaCorta, hoyISO } from '../../../src/lib/fechas';
import { elegirFoto, type OrigenFoto } from '../../../src/lib/foto';
import { formatearMonto, formatearPeso } from '../../../src/lib/format';
import { armarMensaje, enlaceWhatsApp } from '../../../src/lib/mensajes';
import { volver } from '../../../src/lib/navegacion';
import { esPersonal } from '../../../src/lib/roles';
import { usePermiso, useSesion } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { colores, espacios } from '../../../src/ui/tokens';

type Pestana = 'vacunas' | 'parasitos' | 'visitas' | 'turnos';

export default function DetalleMascota() {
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

  const lista = pestana === 'vacunas' ? vacunas : parasitos;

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
        <Hoja acento relleno={espacios.xl} style={{ gap: espacios.l }}>
          <View style={estilos.cabeza}>
            <Pressable onPress={gestiona ? opcionesFoto : undefined} disabled={!gestiona} accessibilityRole="button" accessibilityLabel={gestiona ? `Cambiar foto de ${m.nombre}` : m.nombre}>
              <Miniatura especie={m.especie} foto={m.foto} tamano={92} />
              {gestiona ? (
                <View style={estilos.camara}>
                  <Ionicons name="camera" size={15} color={colores.blanco} />
                </View>
              ) : null}
            </Pressable>
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={estilos.nombre} numberOfLines={1}>
                {m.nombre}
              </Text>
              <View style={estilos.chips}>
                <ChipEstado estado={estado} texto={estado === 'sin-dosis' ? 'Carnet sin dosis' : undefined} />
                <Chip tono="neutro" icono={m.sexo === 'hembra' ? 'female' : m.sexo === 'macho' ? 'male' : 'help'} texto={textoSexo(m.sexo)} />
              </View>
              {proxima ? (
                <Text style={estilos.gris}>
                  Próxima: <Text style={estilos.fuerte}>{proxima.nombre}</Text> el {fechaCorta(proxima.proxima)}
                </Text>
              ) : null}
            </View>
          </View>
          <View style={estilos.datos}>
            {(
              [
                ['Edad', edad(m.nacimiento, hoy)],
                ['Peso', formatearPeso(m.peso)],
                ['Color', m.color || 'Sin dato'],
                ['Nació', m.nacimiento ? fechaCorta(m.nacimiento) : 'Sin dato'],
              ] as const
            ).map(([e, v]) => (
              <View key={e} style={estilos.dato}>
                <Text style={estilos.datoEtiqueta}>{e}</Text>
                <Text style={estilos.datoValor} numberOfLines={1}>
                  {v}
                </Text>
              </View>
            ))}
          </View>
          {personal ? (
            <View style={estilos.tutor}>
              <Pressable
                style={{ flex: 1 }}
                accessibilityRole="button"
                accessibilityLabel={`Ver ficha de ${m.tutor}`}
                onPress={() => router.push({ pathname: '/tutor/[id]', params: { id: m.dueno_id } })}
              >
                <Text style={estilos.datoEtiqueta}>Tutor/a</Text>
                <Text style={estilos.datoValor}>{m.tutor}</Text>
                <Text style={estilos.gris}>{m.telefono || 'Sin teléfono'}</Text>
              </Pressable>
              {m.telefono ? (
                <>
                  <Pressable onPress={() => Linking.openURL(`tel:${m.telefono}`)} accessibilityRole="button" accessibilityLabel={`Llamar a ${m.tutor}`} style={estilos.contacto}>
                    <Ionicons name="call" size={20} color={colores.oscuro} />
                  </Pressable>
                  <Pressable onPress={whatsapp} accessibilityRole="button" accessibilityLabel={`Escribir a ${m.tutor} por WhatsApp`} style={[estilos.contacto, estilos.contactoVerde]}>
                    <Ionicons name="logo-whatsapp" size={21} color={colores.exitoOscuro} />
                  </Pressable>
                </>
              ) : null}
            </View>
          ) : null}
        </Hoja>
      </Aparece>

      {iguales.length > 0 ? (
        <Aparece indice={1}>
          <Hoja relleno={espacios.l} style={estilos.nota}>
            <Ionicons name="information-circle" size={22} color={colores.oscuro} />
            <Text style={estilos.notaTexto}>
              Dos mascotas pueden llamarse igual: también está {iguales.map((x) => `${x.nombre} (${textoEspecie(x.especie).toLowerCase()} de ${x.tutor})`).join(', ')}. Revisa el tutor antes de aplicar una dosis.
            </Text>
          </Hoja>
        </Aparece>
      ) : null}

      <Aparece indice={2} style={estilos.accesos}>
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
        <Hoja style={{ gap: espacios.m }}>
          <Chips<Pestana>
            etiqueta="Sección del carnet"
            valor={pestana}
            onCambiar={setPestana}
            opciones={[
              { valor: 'vacunas', texto: `Vacunas · ${vacunas.length}`, icono: 'shield-checkmark' },
              { valor: 'parasitos', texto: `Desparasitación · ${parasitos.length}`, icono: 'medkit' },
              { valor: 'visitas', texto: `Visitas · ${visitas.length}`, icono: 'clipboard' },
              { valor: 'turnos', texto: `Turnos · ${turnos.length}`, icono: 'calendar' },
            ]}
          />
          {pestana === 'visitas' ? (
            visitas.length === 0 ? (
              <Aviso plano imagen={vacios.visitas} mensaje="Sin visitas registradas." accion={aplica ? 'Registrar visita' : undefined} onAccion={() => router.push({ pathname: '/visita-form', params: { mascota: m.id } })} />
            ) : (
              <>
                {visitas.map((v, i) => (
                  <View key={v.id}>
                    {i > 0 ? <Separador /> : null}
                    <OpcionHoja
                      icono="clipboard"
                      variante="oscuro"
                      texto={v.motivo}
                      detalle={[fechaCorta(v.fecha), v.diagnostico, v.tratamiento].filter(Boolean).join(' · ')}
                      onPress={aplica ? () => router.push({ pathname: '/visita-form', params: { mascota: m.id, id: v.id } }) : undefined}
                      derecha={<Text style={estilos.monto}>{formatearMonto(v.costo)}</Text>}
                    />
                  </View>
                ))}
                <View style={estilos.total}>
                  <Text style={estilos.gris}>Total en consultas</Text>
                  <Text style={estilos.totalValor}>{formatearMonto(total)}</Text>
                </View>
              </>
            )
          ) : pestana === 'turnos' ? (
            turnos.length === 0 ? (
              <Aviso plano imagen={vacios.reservas} mensaje="Sin turnos pedidos." accion="Pedir turno" onAccion={() => router.push({ pathname: '/reserva-nueva', params: { mascota: m.id } })} />
            ) : (
              turnos.map((t, i) => (
                <View key={t.id}>
                  {i > 0 ? <Separador /> : null}
                  <OpcionHoja
                    icono="calendar"
                    texto={fechaCorta(t.estado === 'propuesta' && t.fecha_propuesta ? t.fecha_propuesta : t.fecha)}
                    detalle={`${textoFranja(t.franja)}${t.motivo ? ` · ${t.motivo}` : ''}`}
                    onPress={() => router.push({ pathname: '/reserva/[id]', params: { id: t.id } })}
                    derecha={<ChipReserva estado={t.estado} />}
                  />
                </View>
              ))
            )
          ) : lista.length === 0 ? (
            <Aviso
              plano
              imagen={vacios.carnet}
              mensaje={pestana === 'vacunas' ? 'Todavía no tiene vacunas en el carnet.' : 'Todavía no tiene desparasitaciones.'}
              accion={aplica ? 'Aplicar la primera' : undefined}
              onAccion={() => router.push({ pathname: '/aplicar-dosis', params: { mascota: m.id, tipo: pestana === 'vacunas' ? 'vacuna' : 'interna' } })}
            />
          ) : (
            lista.map((d, i) => (
              <View key={d.id}>
                {i > 0 ? <Separador /> : null}
                <FilaDosis d={d} onPress={() => router.push({ pathname: '/dosis/[id]', params: { id: d.id } })} />
              </View>
            ))
          )}
        </Hoja>
      </Aparece>

      {m.notas ? (
        <Aparece indice={4}>
          <TituloSeccion titulo="Notas" />
          <Hoja relleno={espacios.l} style={{ marginTop: espacios.m }}>
            <Text style={estilos.notas}>{m.notas}</Text>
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
  camara: { position: 'absolute', right: 0, bottom: 0, width: 30, height: 30, borderRadius: 15, backgroundColor: colores.acento, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colores.blanco },
  cabeza: { flexDirection: 'row', alignItems: 'center', gap: espacios.l },
  nombre: { fontSize: 26, fontWeight: '900', color: colores.tinta },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  gris: { fontSize: 13.5, color: colores.gris },
  fuerte: { fontWeight: '800', color: colores.tinta },
  datos: { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: colores.fondo, borderRadius: 18, paddingVertical: espacios.s },
  dato: { width: '50%', paddingVertical: espacios.s, paddingHorizontal: espacios.l },
  datoEtiqueta: { fontSize: 12, color: colores.gris, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.4 },
  datoValor: { fontSize: 15.5, fontWeight: '800', color: colores.tinta, marginTop: 2 },
  tutor: { flexDirection: 'row', alignItems: 'center', gap: espacios.s, borderTopWidth: 1, borderTopColor: colores.linea, paddingTop: espacios.l },
  contacto: { width: 46, height: 46, borderRadius: 23, backgroundColor: colores.cianClaro, alignItems: 'center', justifyContent: 'center' },
  contactoVerde: { backgroundColor: '#D1FAE5' },
  nota: { flexDirection: 'row', gap: espacios.m, backgroundColor: colores.cianSuave, borderWidth: 1, borderColor: colores.bordeCian },
  notaTexto: { flex: 1, fontSize: 13.5, color: colores.profundo, lineHeight: 19 },
  accesos: { flexDirection: 'row', gap: espacios.m },
  monto: { fontSize: 14, fontWeight: '800', color: colores.tinta },
  total: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: colores.linea, paddingTop: espacios.m },
  totalValor: { fontSize: 17, fontWeight: '900', color: colores.tinta },
  notas: { fontSize: 14.5, color: colores.tinta, lineHeight: 21 },
});
