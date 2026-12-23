import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Aparece, Aviso, BotonContorno, BotonDegradado, BotonRedondo, Campo, Cargando, Chips, EncabezadoApp, FilaDato, Hoja, HojaBase, Pantalla, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { ChipReclamo } from '../../../src/components/vet';
import { borrarReclamo, obtenerReclamo, responderReclamo } from '../../../src/db/reclamos';
import { useDatos } from '../../../src/hooks/useDatos';
import { fechaCorta } from '../../../src/lib/fechas';
import { volver } from '../../../src/lib/navegacion';
import { ESTADOS_RECLAMO, pasoReclamo, textoCategoria, type EstadoReclamo } from '../../../src/lib/reclamos';
import { esPersonal } from '../../../src/lib/roles';
import { usePermiso, useSesion } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { colores, espacios } from '../../../src/ui/tokens';

export default function DetalleReclamo() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const personal = sesion ? esPersonal(sesion.rol) : false;
  const borra = usePermiso('borrar');
  const [respondiendo, setRespondiendo] = useState(false);
  const [estado, setEstado] = useState<EstadoReclamo>('revision');
  const [respuesta, setRespuesta] = useState('');
  const [guardando, setGuardando] = useState(false);
  const { datos: r, error, recargar } = useDatos(() => obtenerReclamo(db, Number(id)), [db, id]);
  const propio = r && sesion && r.cuenta_id === sesion.cuentaId;

  if (error || (r === null && !personal) || (r && !personal && !propio)) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Reclamo" onAtras={() => volver(router, '/reclamos')} />}>
        <Aviso imagen={vacios.error} titulo="No encontramos este reclamo" mensaje="Puede que se haya borrado." accion="Volver" onAccion={() => volver(router, '/reclamos')} />
      </Pantalla>
    );
  }

  function abrirRespuesta() {
    if (!r) return;
    setEstado(r.estado === 'abierto' ? 'revision' : r.estado);
    setRespuesta(r.respuesta ?? '');
    setRespondiendo(true);
  }

  async function guardar() {
    if (!r) return;
    setGuardando(true);
    try {
      await responderReclamo(db, r.id, estado, respuesta);
      setRespondiendo(false);
      dialogos.toast('Respuesta guardada: el autor la ve en sus avisos');
      recargar();
    } finally {
      setGuardando(false);
    }
  }

  async function borrar() {
    if (!r) return;
    const ok = await dialogos.confirmar({ titulo: '¿Borrar el reclamo?', mensaje: 'Se borra con su respuesta. No se puede deshacer.', peligro: true, icono: 'trash-outline', textoAceptar: 'Borrar' });
    if (!ok) return;
    await borrarReclamo(db, r.id);
    dialogos.toast('Reclamo borrado', { tipo: 'info' });
    volver(router, '/reclamos');
  }

  const paso = r ? pasoReclamo(r.estado) : 0;
  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo={r?.asunto ?? 'Reclamo'}
          subtitulo={r ? `${textoCategoria(r.categoria)} · ${fechaCorta(r.creado.slice(0, 10))}` : undefined}
          onAtras={() => volver(router, '/reclamos')}
          acciones={borra && r ? <BotonRedondo icono="trash-outline" etiqueta="Borrar reclamo" onPress={borrar} /> : null}
        />
      }
      pie={personal && r ? <BotonDegradado texto={r.respuesta ? 'Cambiar respuesta' : 'Responder'} icono="chatbubble-ellipses" onPress={abrirRespuesta} /> : undefined}
    >
      {!r ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <View style={estilos.cabeza}>
                <Text style={estilos.etiqueta}>Seguimiento</Text>
                <ChipReclamo estado={r.estado} />
              </View>
              <View style={estilos.linea} accessibilityLabel={`Estado: paso ${paso + 1} de 3`}>
                {ESTADOS_RECLAMO.map((e, i) => (
                  <View key={e.valor} style={estilos.paso}>
                    <View style={[estilos.punto, i <= paso && estilos.puntoHecho]}>
                      <Ionicons name={i < paso || r.estado === 'resuelto' ? 'checkmark' : i === paso ? 'ellipse' : 'ellipse-outline'} size={i === paso && r.estado !== 'resuelto' ? 10 : 16} color={i <= paso ? colores.blanco : colores.gris} />
                    </View>
                    {i < ESTADOS_RECLAMO.length - 1 ? <View style={[estilos.tramo, i < paso && estilos.tramoHecho]} /> : null}
                    <Text style={[estilos.textoPaso, i <= paso && { color: colores.tinta, fontWeight: '800' }]}>{e.texto}</Text>
                  </View>
                ))}
              </View>
            </Hoja>
          </Aparece>

          <Aparece indice={1}>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.s }}>
              <TituloSeccion titulo="Lo que nos contaste" icono="chatbox-ellipses" />
              <Text style={estilos.texto}>{r.detalle}</Text>
              <FilaDato etiqueta="Escrito por" valor={r.autor} />
              <FilaDato etiqueta="Última actualización" valor={fechaCorta(r.actualizado.slice(0, 10))} />
            </Hoja>
          </Aparece>

          <Aparece indice={2}>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.s }}>
              <TituloSeccion titulo="Respuesta de la clínica" icono="medkit" />
              <Text style={r.respuesta ? estilos.texto : estilos.gris}>{r.respuesta ?? 'Todavía no hay respuesta. Te avisamos dentro de la app cuando la haya.'}</Text>
            </Hoja>
          </Aparece>
          {!personal ? <BotonContorno texto="Escribir otro reclamo" icono="create-outline" onPress={() => router.push('/reclamo-nuevo')} /> : null}
        </>
      )}

      <HojaBase visible={respondiendo} titulo="Responder reclamo" onCerrar={() => setRespondiendo(false)}>
        <View style={{ gap: espacios.l }}>
          <Chips<EstadoReclamo> etiqueta="Estado" valor={estado} onCambiar={setEstado} opciones={ESTADOS_RECLAMO.map((e) => ({ valor: e.valor, texto: e.texto }))} />
          <Campo etiqueta="Respuesta" icono="chatbubble-outline" placeholder="Escribe la respuesta para el autor" value={respuesta} onChangeText={setRespuesta} multiline maxLength={600} />
          <BotonDegradado texto="Guardar respuesta" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />
        </View>
      </HojaBase>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  cabeza: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  etiqueta: { fontSize: 12, color: colores.gris, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  linea: { flexDirection: 'row' },
  paso: { flex: 1, alignItems: 'center', gap: 6 },
  punto: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: colores.linea, alignItems: 'center', justifyContent: 'center', backgroundColor: colores.blanco, zIndex: 1 },
  puntoHecho: { backgroundColor: colores.secundario, borderColor: colores.secundario },
  tramo: { position: 'absolute', top: 14, left: '60%', right: '-40%', height: 3, backgroundColor: colores.linea },
  tramoHecho: { backgroundColor: colores.secundario },
  textoPaso: { fontSize: 12.5, color: colores.gris, textAlign: 'center' },
  texto: { fontSize: 15, color: colores.tinta, lineHeight: 22 },
  gris: { fontSize: 14, color: colores.gris, lineHeight: 20 },
});
