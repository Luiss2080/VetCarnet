import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { Aparece, Avatar, Aviso, BotonContorno, BotonRedondo, Cargando, EncabezadoApp, FilaDato, Hoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { FilaMascota, Restringido } from '../../../src/components/vet';
import { borrarTutor, listarMascotas, obtenerTutor } from '../../../src/db/mascotas';
import { useDatos } from '../../../src/hooks/useDatos';
import { enlaceWhatsApp } from '../../../src/lib/mensajes';
import { volver } from '../../../src/lib/navegacion';
import { usePermiso } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { colores, espacios } from '../../../src/ui/tokens';

export default function PantallaTutor() {
  return (
    <Restringido accion="gestionarTutores" titulo="Tutor">
      <Tutor />
    </Restringido>
  );
}

function Tutor() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tutorId = Number(id);
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const borra = usePermiso('borrar');
  const { datos, error, recargar } = useDatos(async () => {
    const t = await obtenerTutor(db, tutorId);
    if (!t) return false as const;
    return { t, mascotas: await listarMascotas(db, tutorId) };
  }, [db, tutorId]);

  const atras = () => volver(router, '/tutores');
  if (error || !datos) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Tutor" onAtras={atras} />}>
        {error ? (
          <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
        ) : datos === false ? (
          <Aviso imagen={vacios.busqueda} titulo="No encontramos a este tutor" mensaje="Puede que se haya borrado." accion="Volver" onAccion={atras} />
        ) : (
          <Cargando />
        )}
      </Pantalla>
    );
  }
  const { t, mascotas } = datos;

  async function borrar() {
    const ok = await dialogos.confirmar({
      titulo: `¿Borrar a ${t.nombre}?`,
      mensaje: mascotas.length
        ? `También se borran sus ${mascotas.length} mascotas con sus carnets, visitas y turnos. Esta acción no se puede deshacer.`
        : 'Esta acción no se puede deshacer.',
      tipo: 'aviso',
      peligro: true,
      textoAceptar: 'Borrar tutor',
    });
    if (!ok) return;
    await borrarTutor(db, t.id);
    router.replace('/tutores');
  }

  const wa = enlaceWhatsApp(t.telefono, `Hola ${t.nombre.split(' ')[0]}, `);

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo={t.nombre}
          subtitulo={`${t.mascotas} ${t.mascotas === 1 ? 'mascota' : 'mascotas'}`}
          onAtras={atras}
          acciones={<BotonRedondo icono="create-outline" etiqueta="Editar tutor" onPress={() => router.push({ pathname: '/tutor-form', params: { id: t.id } })} />}
        />
      }
    >
      <Aparece>
        <Hoja acento relleno={espacios.xl} style={{ gap: espacios.m }}>
          <View style={estilos.cabeza}>
            <Avatar nombre={t.nombre} tamano={64} />
            <View style={{ flex: 1 }}>
              <Text style={estilos.nombre}>{t.nombre}</Text>
              <Text style={estilos.gris}>Tutor/a de la clínica</Text>
            </View>
          </View>
          <FilaDato etiqueta="Teléfono" valor={t.telefono || 'Sin teléfono'} />
          <FilaDato etiqueta="Dirección" valor={t.direccion || 'Sin dato'} separador={false} />
          {t.telefono ? (
            <View style={estilos.botones}>
              <Pressable style={estilos.boton} onPress={() => Linking.openURL(`tel:${t.telefono}`)} accessibilityRole="button" accessibilityLabel="Llamar">
                <Ionicons name="call" size={18} color={colores.oscuro} />
                <Text style={estilos.textoBoton}>Llamar</Text>
              </Pressable>
              {wa ? (
                <Pressable style={[estilos.boton, estilos.verde]} onPress={() => Linking.openURL(wa)} accessibilityRole="button" accessibilityLabel="Escribir por WhatsApp">
                  <Ionicons name="logo-whatsapp" size={18} color={colores.exitoOscuro} />
                  <Text style={[estilos.textoBoton, { color: colores.exitoOscuro }]}>WhatsApp</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <TituloSeccion titulo="Mascotas" accion="Agregar" onAccion={() => router.push({ pathname: '/mascota-form', params: { tutor: t.id } })} />
      </Aparece>
      <Aparece indice={2}>
        <Hoja relleno={espacios.m}>
          {mascotas.length === 0 ? (
            <Aviso plano imagen={vacios.mascotas} mensaje="Este tutor todavía no tiene mascotas cargadas." accion="Agregar mascota" onAccion={() => router.push({ pathname: '/mascota-form', params: { tutor: t.id } })} />
          ) : (
            mascotas.map((m, i) => (
              <View key={m.id}>
                {i > 0 ? <Separador /> : null}
                <FilaMascota m={m} conTutor={false} onPress={() => router.push({ pathname: '/mascota/[id]', params: { id: m.id } })} />
              </View>
            ))
          )}
        </Hoja>
      </Aparece>
      {borra ? (
        <Aparece indice={3}>
          <BotonContorno texto="Borrar tutor" icono="trash-outline" peligro onPress={borrar} />
        </Aparece>
      ) : null}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  cabeza: { flexDirection: 'row', alignItems: 'center', gap: espacios.l },
  nombre: { fontSize: 22, fontWeight: '900', color: colores.tinta },
  gris: { fontSize: 13.5, color: colores.gris },
  botones: { flexDirection: 'row', gap: espacios.s },
  boton: { flex: 1, height: 46, borderRadius: 999, backgroundColor: colores.cianClaro, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  verde: { backgroundColor: '#D1FAE5' },
  textoBoton: { fontSize: 14.5, fontWeight: '800', color: colores.oscuro },
});
