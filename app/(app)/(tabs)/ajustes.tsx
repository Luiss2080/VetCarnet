import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { StyleSheet, Text, View } from 'react-native';

import { Aparece, Avatar, BotonContorno, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { datosClinica } from '../../../src/db/ajustes';
import { useDatos } from '../../../src/hooks/useDatos';
import { useFotoPerfil } from '../../../src/hooks/useFotoPerfil';
import { etiquetaRol } from '../../../src/lib/roles';
import { cerrarSesion, usePermiso, useSesion } from '../../../src/lib/sesion';
import { colores, espacios } from '../../../src/ui/tokens';

export default function Ajustes() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const equipo = usePermiso('gestionarEquipo');
  const clinica = usePermiso('datosClinica');
  const esquemas = usePermiso('editarEsquemas');
  const respaldo = usePermiso('respaldo');
  const personal = usePermiso('verRecordatorios');
  const panel = usePermiso('verPanel');
  const { datos } = useDatos(() => datosClinica(db), [db]);
  const foto = useFotoPerfil();

  async function salir() {
    const ok = await dialogos.confirmar({ titulo: '¿Cerrar sesión?', mensaje: 'Los datos quedan guardados en este teléfono.', icono: 'log-out-outline', textoAceptar: 'Cerrar sesión' });
    if (ok) await cerrarSesion();
  }

  return (
    <Pantalla
      conBarraInferior
      encabezado={
        <EncabezadoApp
          izquierda={<Avatar nombre={sesion?.nombre ?? '?'} foto={foto} tamano={52} claro />}
          antetitulo="Ajustes"
          titulo={sesion?.nombre ?? ''}
          subtitulo={sesion ? `@${sesion.usuario} · ${etiquetaRol(sesion.rol)}` : undefined}
        />
      }
    >
      <Aparece>
        <Hoja acento relleno={espacios.xl} style={{ gap: 4 }}>
          <Text style={estilos.etiqueta}>Clínica</Text>
          <Text style={estilos.clinica}>{datos?.nombre ?? '…'}</Text>
          <Text style={estilos.gris}>{[datos?.telefono && `Tel. ${datos.telefono}`, datos?.direccion].filter(Boolean).join(' · ') || 'Completa los datos para el carnet y los mensajes'}</Text>
          {sesion && sesion.rol !== 'veterinario' ? <Text style={estilos.gris}>Titular: {sesion.titular}</Text> : null}
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <TituloSeccion titulo="Cuenta" icono="person-circle" />
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.m}>
          <OpcionHoja icono="person-circle" texto="Mi perfil" detalle="Foto, nombre y seguridad" onPress={() => router.push('/perfil')} />
          <Separador />
          <OpcionHoja icono="options" texto="Preferencias" detalle="Avisos, animaciones y tamaño del texto" onPress={() => router.push('/preferencias')} />
          <Separador />
          <OpcionHoja icono="key" texto="Cambiar contraseña" detalle="Pide la actual por seguridad" onPress={() => router.push('/cambiar-clave')} />
          {equipo ? (
            <>
              <Separador />
              <OpcionHoja icono="people" texto="Equipo y accesos" detalle="Recepción y tutores que entran a la clínica" onPress={() => router.push('/equipo')} />
            </>
          ) : null}
        </Hoja>
      </Aparece>

      {personal ? (
        <>
          <Aparece indice={3}>
            <TituloSeccion titulo="Clínica" icono="medkit" />
          </Aparece>
          <Aparece indice={4}>
            <Hoja relleno={espacios.m}>
              {clinica ? (
                <>
                  <OpcionHoja icono="business" texto="Datos de la clínica" detalle="Nombre, teléfono, mensaje de WhatsApp y avisos" onPress={() => router.push('/clinica')} />
                  <Separador />
                </>
              ) : null}
              {esquemas ? (
                <>
                  <OpcionHoja icono="repeat" texto="Esquemas de dosis" detalle="Intervalos por especie para sugerir la próxima" onPress={() => router.push('/esquemas')} />
                  <Separador />
                </>
              ) : null}
              <OpcionHoja icono="notifications" texto="Recordatorios" detalle="Dosis vencidas y por vencer" onPress={() => router.push('/recordatorios')} />
              <Separador />
              <OpcionHoja icono="people-circle" texto="Tutores" detalle="Contactos de las familias" onPress={() => router.push('/tutores')} />
              {panel ? (
                <>
                  <Separador />
                  <OpcionHoja icono="stats-chart" texto="Panel semanal" detalle="Turnos y dosis de la semana" onPress={() => router.push('/panel')} />
                </>
              ) : null}
            </Hoja>
          </Aparece>
        </>
      ) : null}

      {respaldo ? (
        <>
          <Aparece indice={5}>
            <TituloSeccion titulo="Datos" icono="server" />
          </Aparece>
          <Aparece indice={6}>
            <Hoja relleno={espacios.m}>
              <OpcionHoja icono="cloud-download" texto="Respaldo y restauración" detalle="Guardar toda la clínica en un archivo o recuperarla" onPress={() => router.push('/respaldo')} />
            </Hoja>
          </Aparece>
        </>
      ) : null}

      <Aparece indice={7}>
        <TituloSeccion titulo="Más" icono="apps" />
      </Aparece>
      <Aparece indice={8}>
        <Hoja relleno={espacios.m}>
          <OpcionHoja icono="notifications-circle" texto="Avisos" detalle="Dosis, turnos y respuestas dentro de la app" onPress={() => router.push('/notificaciones')} />
          <Separador />
          <OpcionHoja icono="bar-chart" texto="Estadísticas" detalle="Vacunación, turnos y cumplimiento con gráficos" onPress={() => router.push('/estadisticas')} />
          <Separador />
          <OpcionHoja icono="time" texto="Historial clínico" detalle="Dosis y visitas con filtros" onPress={() => router.push('/historial')} />
          <Separador />
          <OpcionHoja icono="star" texto="Favoritas" detalle="Mascotas marcadas con estrella" variante="acento" onPress={() => router.push('/favoritos')} />
          <Separador />
          <OpcionHoja icono="help-buoy" texto="Ayuda y reclamos" detalle="Preguntas frecuentes, contacto y seguimiento" onPress={() => router.push('/ayuda')} />
          <Separador />
          <OpcionHoja icono="information-circle" texto="Acerca de VetCarnet" detalle="Versión, términos y privacidad" variante="oscuro" onPress={() => router.push('/acerca')} />
        </Hoja>
      </Aparece>

      <Aparece indice={9}>
        <View style={{ gap: espacios.s }}>
          <BotonContorno texto="Cerrar sesión" icono="log-out-outline" peligro onPress={salir} />
          <Text style={estilos.version}>VetCarnet 1.0 · funciona sin internet</Text>
        </View>
      </Aparece>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  etiqueta: { fontSize: 12, color: colores.gris, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  clinica: { fontSize: 22, fontWeight: '900', color: colores.tinta },
  gris: { fontSize: 13.5, color: colores.gris },
  version: { textAlign: 'center', fontSize: 12, color: colores.gris },
});
