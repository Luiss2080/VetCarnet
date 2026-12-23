import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { Aparece, Aviso, BotonContorno, BotonDegradado, BotonRedondo, Cargando, EncabezadoApp, FilaDato, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { CampoFecha, ChipEstado, Miniatura } from '../../../src/components/vet';
import { datosClinica } from '../../../src/db/ajustes';
import { borrarDosis, marcarAvisado, obtenerDosis, posponerDosis } from '../../../src/db/dosis';
import { useDatos } from '../../../src/hooks/useDatos';
import { estadoDosis } from '../../../src/lib/carnet';
import { textoTipo } from '../../../src/lib/catalogo';
import { fechaCorta, fechaLarga, hoyISO, relativo, sumarDias } from '../../../src/lib/fechas';
import { formatearPeso } from '../../../src/lib/format';
import { armarMensaje, enlaceWhatsApp } from '../../../src/lib/mensajes';
import { volver } from '../../../src/lib/navegacion';
import { reprogramarAvisos } from '../../../src/lib/notificaciones';
import { usePermiso, useSesion } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { colores, espacios } from '../../../src/ui/tokens';

export default function DetalleDosis() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const dosisId = Number(id);
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const aplica = usePermiso('aplicarDosis');
  const borra = usePermiso('borrar');

  const { datos, error, recargar } = useDatos(async () => {
    const d = await obtenerDosis(db, dosisId);
    if (!d || (sesion?.rol === 'tutor' && d.dueno_id !== sesion.duenoId)) return false as const;
    return { d, clinica: await datosClinica(db, sesion?.titular) };
  }, [db, dosisId, sesion?.rol, sesion?.duenoId]);

  const atras = () => volver(router);
  if (error || datos === null || datos === false) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Aplicación" onAtras={atras} />}>
        {error ? (
          <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
        ) : datos === false ? (
          <Aviso imagen={vacios.busqueda} titulo="No encontramos esta aplicación" mensaje="Puede que se haya borrado." accion="Volver" onAccion={atras} />
        ) : (
          <Cargando />
        )}
      </Pantalla>
    );
  }

  const { d, clinica } = datos;
  const hoy = hoyISO();
  const estado = estadoDosis(d, hoy);
  const pendiente = !d.cumplida && !!d.proxima;

  async function avisar() {
    const texto = armarMensaje(clinica.plantilla, { tutor: d.tutor, mascota: d.mascota, vacuna: d.nombre, fecha: d.proxima ?? hoy, clinica: clinica.nombre });
    const url = enlaceWhatsApp(d.telefono, texto);
    if (!url) {
      dialogos.avisar({ titulo: 'Sin teléfono', mensaje: `${d.tutor} no tiene un teléfono válido.`, tipo: 'aviso' });
      return;
    }
    await Linking.openURL(url).catch(() => undefined);
    await marcarAvisado(db, d.id);
    recargar();
  }

  async function mover(nueva: string) {
    if (!nueva) return;
    await posponerDosis(db, d.id, nueva);
    datosClinica(db).then((c) => reprogramarAvisos(db, c.avisos));
    recargar();
    dialogos.avisar({ titulo: 'Guardado correctamente.', mensaje: `La próxima dosis quedó para el ${fechaLarga(nueva)}.`, tipo: 'exito' });
  }

  async function borrar() {
    const ok = await dialogos.confirmar({
      titulo: '¿Borrar esta aplicación?',
      mensaje: `${d.nombre} del ${fechaCorta(d.fecha)} se quita del carnet de ${d.mascota}. Esta acción no se puede deshacer.`,
      tipo: 'aviso',
      peligro: true,
      textoAceptar: 'Borrar',
    });
    if (!ok) return;
    await borrarDosis(db, d.id);
    router.back();
  }

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo={d.nombre}
          subtitulo={`${d.mascota} · ${textoTipo(d.tipo)}`}
          onAtras={atras}
          acciones={aplica ? <BotonRedondo icono="create-outline" etiqueta="Editar" onPress={() => router.push({ pathname: '/aplicar-dosis', params: { id: d.id } })} /> : null}
        />
      }
    >
      <Aparece>
        <Hoja acento relleno={espacios.xl} style={{ gap: espacios.m }}>
          <View style={estilos.cabeza}>
            <Miniatura tipo={d.tipo} tamano={84} />
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={estilos.nombre}>{d.nombre}</Text>
              <ChipEstado estado={estado} />
              {pendiente ? <Text style={estilos.gris}>{relativo(d.proxima!, hoy)} · {fechaLarga(d.proxima!)}</Text> : null}
            </View>
          </View>
          <View>
            <FilaDato etiqueta="Mascota" valor={`${d.mascota} (${d.tutor})`} />
            <FilaDato etiqueta="Tipo" valor={textoTipo(d.tipo)} />
            <FilaDato etiqueta="Aplicada" valor={fechaLarga(d.fecha)} />
            <FilaDato etiqueta="Lote" valor={d.lote || 'Sin dato'} />
            <FilaDato etiqueta="Próxima dosis" valor={d.cumplida ? 'Cumplida con una aplicación posterior' : d.proxima ? fechaLarga(d.proxima) : 'Sin refuerzo'} />
            {d.peso ? <FilaDato etiqueta="Peso del día" valor={formatearPeso(d.peso)} /> : null}
            {d.aplicada_por ? <FilaDato etiqueta="Registró" valor={d.aplicada_por} /> : null}
            {d.avisado ? <FilaDato etiqueta="Tutor avisado" valor={fechaCorta(d.avisado)} /> : null}
            {d.nota ? <FilaDato etiqueta="Nota" valor={d.nota} separador={false} /> : null}
          </View>
        </Hoja>
      </Aparece>

      {aplica && pendiente ? (
        <>
          <Aparece indice={1}>
            <TituloSeccion titulo="Próxima dosis" subtitulo="Avisa al tutor o cambia la fecha" />
          </Aparece>
          <Aparece indice={2}>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <BotonDegradado texto="Avisar por WhatsApp" icono="logo-whatsapp" variante="exito" onPress={avisar} />
              <BotonDegradado
                texto="Aplicar el refuerzo ahora"
                icono="eyedrop-outline"
                onPress={() => router.push({ pathname: '/aplicar-dosis', params: { mascota: d.mascota_id, tipo: d.tipo, nombre: d.nombre } })}
              />
              <CampoFecha etiqueta="Mover la fecha" valor={d.proxima ?? ''} onCambiar={mover} minimo={sumarDias(d.fecha, 1)} icono="swap-horizontal" ayuda="El veterinario puede cambiar la fecha sugerida" />
            </Hoja>
          </Aparece>
        </>
      ) : null}

      {borra ? (
        <Aparece indice={3}>
          <BotonContorno texto="Borrar aplicación" icono="trash-outline" peligro onPress={borrar} />
        </Aparece>
      ) : null}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  cabeza: { flexDirection: 'row', alignItems: 'center', gap: espacios.l },
  nombre: { fontSize: 22, fontWeight: '900', color: colores.tinta },
  gris: { fontSize: 13.5, color: colores.gris },
});
