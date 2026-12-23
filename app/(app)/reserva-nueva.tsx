import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Aparece, Aviso, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, OpcionHoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { CampoFecha, Miniatura } from '../../src/components/vet';
import { listarMascotas } from '../../src/db/mascotas';
import { crearReserva } from '../../src/db/reservas';
import type { MascotaLista } from '../../src/db/tipos';
import { useAvisoCambios } from '../../src/hooks/useAvisoCambios';
import { FRANJAS, textoEspecie, type Franja } from '../../src/lib/catalogo';
import { fechaLarga, hoyISO, sumarDias } from '../../src/lib/fechas';
import { volver } from '../../src/lib/navegacion';
import { MAXIMO_DIAS_RESERVA, validarFechaReserva } from '../../src/lib/reservas';
import { filtroTutor, useSesion } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';

export default function NuevaReserva() {
  const params = useLocalSearchParams<{ mascota?: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const tutor = sesion?.rol === 'tutor';
  const hoy = hoyISO();
  const [mascotas, setMascotas] = useState<MascotaLista[] | null>(null);
  const [mascotaId, setMascotaId] = useState(params.mascota ?? '');
  const [fecha, setFecha] = useState('');
  const [franja, setFranja] = useState<Franja>('manana');
  const [motivo, setMotivo] = useState('');
  const [errores, setErrores] = useState<{ mascota?: string; fecha?: string; motivo?: string }>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    listarMascotas(db, filtroTutor(sesion)).then((l) => {
      setMascotas(l);
      if (l.length === 1) setMascotaId(String(l[0].id));
    });
  }, [db, sesion]);

  const { permitirSalida } = useAvisoCambios((!!fecha || !!motivo.trim()) && !guardando);
  const mascota = mascotas?.find((m) => String(m.id) === mascotaId);

  function elegirMascota() {
    dialogos.opciones(
      'Elige la mascota',
      (mascotas ?? []).map((m) => ({
        icono: 'paw' as const,
        texto: `${m.nombre} · ${textoEspecie(m.especie)}`,
        detalle: tutor ? m.raza ?? undefined : m.tutor,
        marcada: String(m.id) === mascotaId,
        onPress: () => setMascotaId(String(m.id)),
      })),
    );
  }

  async function enviar() {
    const e: typeof errores = {};
    if (!mascotaId) e.mascota = 'Elige la mascota';
    const ef = validarFechaReserva(fecha, hoy);
    if (ef) e.fecha = ef;
    if (motivo.trim().length > 120) e.motivo = 'Máximo 120 caracteres';
    setErrores(e);
    if (Object.keys(e).length) return;
    setGuardando(true);
    try {
      await crearReserva(db, { mascota_id: Number(mascotaId), fecha, franja, motivo: motivo.trim() || null, pedida_por: sesion?.nombre ?? 'Recepción' });
      permitirSalida();
      await dialogos.avisar({
        titulo: 'Turno pedido',
        mensaje: tutor
          ? `Pediste turno para ${mascota?.nombre} el ${fechaLarga(fecha)}. La clínica lo confirma o te propone otra fecha: lo vas a ver en «Mis turnos».`
          : `Quedó pendiente en la bandeja para el ${fechaLarga(fecha)}.`,
        tipo: 'exito',
      });
      router.replace('/reservas');
    } catch {
      dialogos.avisar({ titulo: 'No se pudo guardar.', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  if (mascotas && mascotas.length === 0) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Pedir turno" onAtras={() => volver(router)} />}>
        <Aviso imagen={vacios.mascotas} titulo="Sin mascotas" mensaje={tutor ? 'La clínica todavía no cargó la ficha de tu mascota.' : 'Primero carga la ficha de la mascota.'} />
      </Pantalla>
    );
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Pedir turno" subtitulo="Para vacunas, refuerzos o control" onAtras={() => volver(router)} />}
      pie={<BotonDegradado texto="Enviar pedido" icono="send-outline" variante="acento" onPress={enviar} cargando={guardando} />}
    >
      {!mascotas ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.m }}>
              <TituloSeccion titulo="Mascota" />
              <View style={[estilos.selector, errores.mascota ? { borderColor: colores.peligro } : null]}>
                {mascota ? (
                  <OpcionHoja icono="paw" texto={mascota.nombre} detalle={`${textoEspecie(mascota.especie)}${tutor ? '' : ` · ${mascota.tutor}`}`} onPress={elegirMascota} derecha={<Miniatura especie={mascota.especie} tamano={44} />} />
                ) : (
                  <OpcionHoja icono="paw-outline" texto="Elegir mascota" detalle="Toca para elegir" onPress={elegirMascota} />
                )}
              </View>
              {errores.mascota ? <Text style={estilos.error}>{errores.mascota}</Text> : null}
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <TituloSeccion titulo="Fecha y horario" subtitulo={`Desde hoy y hasta ${MAXIMO_DIAS_RESERVA} días adelante`} />
              <CampoFecha etiqueta="Día que prefieres" valor={fecha} onCambiar={setFecha} minimo={hoy} maximo={sumarDias(hoy, MAXIMO_DIAS_RESERVA)} error={errores.fecha} ayuda="Una fecha pasada no se puede pedir" />
              <View style={{ gap: 6 }}>
                <Text style={estilos.etiqueta}>Horario</Text>
                <Chips<Franja>
                  etiqueta="Horario"
                  valor={franja}
                  onCambiar={setFranja}
                  opciones={FRANJAS.map((x) => ({ valor: x.valor, texto: `${x.texto} · ${x.horario}`, icono: x.valor === 'manana' ? 'sunny-outline' : 'partly-sunny-outline' }))}
                />
              </View>
              <Campo etiqueta="Motivo" icono="chatbox-ellipses-outline" placeholder="Refuerzo de la antirrábica, control…" value={motivo} onChangeText={setMotivo} error={errores.motivo} autoCapitalize="sentences" />
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  selector: { borderWidth: 1.5, borderColor: colores.linea, borderRadius: 18, paddingHorizontal: espacios.s },
  error: { color: colores.peligro, fontSize: 12.5, fontWeight: '600', marginLeft: 12 },
  etiqueta: { fontSize: 13, fontWeight: '700', color: colores.tinta, marginLeft: 4 },
});
