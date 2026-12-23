import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { Aparece, Aviso, BotonContorno, BotonDegradado, Campo, Cargando, EncabezadoApp, FilaDato, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { CampoFecha, ChipReserva, Miniatura } from '../../../src/components/vet';
import { datosClinica } from '../../../src/db/ajustes';
import { cambiarReserva, obtenerReserva } from '../../../src/db/reservas';
import { useDatos } from '../../../src/hooks/useDatos';
import { textoEspecie, textoFranja } from '../../../src/lib/catalogo';
import { fechaLarga, hoyISO, sumarDias } from '../../../src/lib/fechas';
import { enlaceWhatsApp } from '../../../src/lib/mensajes';
import { volver } from '../../../src/lib/navegacion';
import { accionesPosibles, MAXIMO_DIAS_RESERVA, TEXTO_RESERVA, validarFechaReserva, type AccionReserva } from '../../../src/lib/reservas';
import { esPersonal } from '../../../src/lib/roles';
import { useSesion } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { colores, espacios } from '../../../src/ui/tokens';

export default function DetalleReserva() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const clinicaResponde = sesion ? esPersonal(sesion.rol) : false;
  const [proponiendo, setProponiendo] = useState(false);
  const [nuevaFecha, setNuevaFecha] = useState('');
  const [nota, setNota] = useState('');
  const [errorFecha, setErrorFecha] = useState<string>();
  const [ocupado, setOcupado] = useState(false);
  const hoy = hoyISO();

  const { datos, error, recargar } = useDatos(async () => {
    const r = await obtenerReserva(db, Number(id));
    if (!r || (sesion?.rol === 'tutor' && r.dueno_id !== sesion.duenoId)) return false as const;
    return { r, clinica: await datosClinica(db, sesion?.titular) };
  }, [db, id, sesion?.rol, sesion?.duenoId]);

  const atras = () => volver(router, '/reservas');
  if (error || !datos) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Turno" onAtras={atras} />}>
        {error ? (
          <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
        ) : datos === false ? (
          <Aviso imagen={vacios.busqueda} titulo="No encontramos este turno" mensaje="Puede que se haya borrado." accion="Volver" onAccion={atras} />
        ) : (
          <Cargando />
        )}
      </Pantalla>
    );
  }
  const { r, clinica } = datos;
  const acciones = accionesPosibles(r.estado, clinicaResponde);

  async function hacer(accion: AccionReserva) {
    if (accion === 'rechazar' || accion === 'cancelar') {
      const ok = await dialogos.confirmar({
        titulo: accion === 'rechazar' ? '¿Rechazar el turno?' : '¿Cancelar el turno?',
        mensaje: 'El turno queda cerrado. Esta acción no se puede deshacer.',
        tipo: 'aviso',
        peligro: true,
        textoAceptar: accion === 'rechazar' ? 'Rechazar' : 'Cancelar turno',
        textoCancelar: 'Volver',
      });
      if (!ok) return;
    }
    if (accion === 'proponer') {
      const e = validarFechaReserva(nuevaFecha, hoy);
      setErrorFecha(e);
      if (e) return;
    }
    setOcupado(true);
    try {
      const estado = await cambiarReserva(db, r.id, accion, { fechaPropuesta: nuevaFecha || undefined, respuesta: nota.trim() || undefined });
      setProponiendo(false);
      setNota('');
      await recargar();
      dialogos.avisar({ titulo: 'Guardado correctamente.', mensaje: `El turno ahora está: ${TEXTO_RESERVA[estado].toLowerCase()}.`, tipo: 'exito' });
    } catch (e) {
      dialogos.avisar({ titulo: 'No se pudo cambiar', mensaje: e instanceof Error ? e.message : 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setOcupado(false);
    }
  }

  function escribir() {
    const destino = clinicaResponde ? r.telefono : clinica.telefono;
    const texto = clinicaResponde
      ? `Hola ${r.tutor.split(' ')[0]}, sobre el turno de ${r.mascota} en ${clinica.nombre}: `
      : `Hola, soy ${r.tutor}. Escribo por el turno de ${r.mascota}: `;
    const url = enlaceWhatsApp(destino, texto);
    if (url) Linking.openURL(url).catch(() => undefined);
    else dialogos.avisar({ titulo: 'Sin teléfono', mensaje: 'No hay un teléfono válido para escribir.', tipo: 'aviso' });
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Turno" subtitulo={`${r.mascota} · ${TEXTO_RESERVA[r.estado]}`} onAtras={atras} />}>
      <Aparece>
        <Hoja acento relleno={espacios.xl} style={{ gap: espacios.m }}>
          <View style={estilos.cabeza}>
            <Miniatura especie={r.especie} tamano={72} />
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={estilos.nombre}>{r.mascota}</Text>
              <Text style={estilos.gris}>
                {textoEspecie(r.especie)} · {r.tutor}
              </Text>
              <ChipReserva estado={r.estado} />
            </View>
          </View>
          <View>
            <FilaDato etiqueta="Fecha pedida" valor={fechaLarga(r.fecha)} />
            {r.fecha_propuesta ? <FilaDato etiqueta="Fecha propuesta" valor={fechaLarga(r.fecha_propuesta)} destacado /> : null}
            <FilaDato etiqueta="Horario" valor={textoFranja(r.franja)} />
            <FilaDato etiqueta="Motivo" valor={r.motivo || 'Sin detalle'} />
            <FilaDato etiqueta="Pedido por" valor={r.pedida_por || r.tutor} separador={!!r.respuesta} />
            {r.respuesta ? <FilaDato etiqueta="Respuesta de la clínica" valor={r.respuesta} separador={false} /> : null}
          </View>
        </Hoja>
      </Aparece>

      {acciones.length > 0 ? (
        <>
          <Aparece indice={1}>
            <TituloSeccion titulo={clinicaResponde ? 'Responder' : 'Tu respuesta'} subtitulo={clinicaResponde ? 'Confirma o propone otra fecha' : r.estado === 'propuesta' ? 'La clínica te propuso otra fecha' : 'Esperando a la clínica'} />
          </Aparece>
          <Aparece indice={2}>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.m }}>
              {acciones.includes('confirmar') ? <BotonDegradado texto="Confirmar turno" icono="checkmark-circle-outline" variante="exito" onPress={() => hacer('confirmar')} cargando={ocupado} /> : null}
              {acciones.includes('aceptarPropuesta') ? (
                <BotonDegradado texto={`Aceptar el ${r.fecha_propuesta ? fechaLarga(r.fecha_propuesta) : 'nuevo día'}`} icono="checkmark-circle-outline" variante="exito" onPress={() => hacer('aceptarPropuesta')} cargando={ocupado} />
              ) : null}
              {acciones.includes('atender') ? <BotonDegradado texto="Marcar como atendido" icono="medkit-outline" onPress={() => hacer('atender')} cargando={ocupado} /> : null}
              {acciones.includes('proponer') ? (
                proponiendo ? (
                  <View style={estilos.propuesta}>
                    <CampoFecha etiqueta="Nueva fecha" valor={nuevaFecha} onCambiar={setNuevaFecha} minimo={hoy} maximo={sumarDias(hoy, MAXIMO_DIAS_RESERVA)} error={errorFecha} ayuda="Una fecha pasada no se puede pedir" />
                    <Campo etiqueta="Mensaje para el tutor" icono="chatbox-outline" placeholder="Ese día estamos completos…" value={nota} onChangeText={setNota} />
                    <BotonDegradado texto="Enviar propuesta" icono="swap-horizontal" onPress={() => hacer('proponer')} cargando={ocupado} />
                  </View>
                ) : (
                  <BotonContorno texto="Proponer otra fecha" icono="swap-horizontal" onPress={() => setProponiendo(true)} />
                )
              ) : null}
              <BotonContorno texto="Escribir por WhatsApp" icono="logo-whatsapp" onPress={escribir} />
              {acciones.includes('rechazar') ? <BotonContorno texto="Rechazar" icono="close-circle-outline" peligro onPress={() => hacer('rechazar')} /> : null}
              {acciones.includes('cancelar') ? <BotonContorno texto="Cancelar turno" icono="trash-outline" peligro onPress={() => hacer('cancelar')} /> : null}
            </Hoja>
          </Aparece>
        </>
      ) : null}

      <Aparece indice={3}>
        <BotonContorno texto="Ver carnet de la mascota" icono="id-card-outline" onPress={() => router.push({ pathname: '/mascota/[id]', params: { id: r.mascota_id } })} />
      </Aparece>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  cabeza: { flexDirection: 'row', alignItems: 'center', gap: espacios.l },
  nombre: { fontSize: 22, fontWeight: '900', color: colores.tinta },
  gris: { fontSize: 13.5, color: colores.gris },
  propuesta: { gap: espacios.m, backgroundColor: colores.fondo, borderRadius: 18, padding: espacios.m },
});
