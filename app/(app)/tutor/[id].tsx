import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Linking, Pressable, View } from 'react-native';

import { Aparece, Avatar, Aviso, BotonContorno, BotonRedondo, Cargando, EncabezadoApp, FilaDato, Hoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../../../src/components/ui';
import { FilaMascota, Restringido } from '../../../src/components/vet';
import { quitarAccesosDeFicha } from '../../../src/db/cuentas';
import { borrarTutor, listarMascotas, obtenerTutor } from '../../../src/db/mascotas';
import { useDatos } from '../../../src/hooks/useDatos';
import { enlaceWhatsApp } from '../../../src/lib/mensajes';
import { volver } from '../../../src/lib/navegacion';
import { usePermiso, useSesion } from '../../../src/lib/sesion';
import { vacios } from '../../../src/ui/imagenes';
import { colores, espacios } from '../../../src/ui/tokens';
import { Text } from '../../../src/components/ui/Texto';
import { useTema } from '../../../src/ui/tema';

export default function PantallaTutor() {
  return (
    <Restringido accion="gestionarTutores" titulo="Tutor">
      <Tutor />
    </Restringido>
  );
}

function Tutor() {
  const { c } = useTema();
  const { id } = useLocalSearchParams<{ id: string }>();
  const tutorId = Number(id);
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const borra = usePermiso('borrar');
  const sesion = useSesion();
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
        ? `También se borran sus ${mascotas.length} mascotas con sus carnets, visitas y turnos, sus reclamos y su acceso a la app. Esta acción no se puede deshacer.`
        : 'También se borran sus reclamos y su acceso a la app. Esta acción no se puede deshacer.',
      tipo: 'aviso',
      peligro: true,
      textoAceptar: 'Borrar tutor',
    });
    if (!ok) return;
    try {
      await borrarTutor(db, t.id);
      const quitadas = sesion ? await quitarAccesosDeFicha(sesion.base, t.id) : 0;
      dialogos.toast(quitadas ? 'Tutor borrado, también su acceso a la app' : 'Tutor borrado', { tipo: 'info' });
      router.replace('/tutores');
    } catch (e) {
      console.error(e);
      dialogos.avisar({ titulo: 'No se pudo borrar', mensaje: 'Intenta de nuevo.', tipo: 'error' });
    }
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
          <View className="flex-row items-center gap-[16px]">
            <Avatar nombre={t.nombre} tamano={64} />
            <View style={{ flex: 1 }}>
              <Text className="text-[22px] font-black text-tinta dark:text-noche-tinta">{t.nombre}</Text>
              <Text className="text-[13.5px] text-gris dark:text-noche-gris">Tutor/a de la clínica</Text>
            </View>
          </View>
          <FilaDato etiqueta="Teléfono" valor={t.telefono || 'Sin teléfono'} />
          <FilaDato etiqueta="Dirección" valor={t.direccion || 'Sin dato'} separador={false} />
          {t.telefono ? (
            <View className="flex-row gap-[8px]">
              <Pressable className="flex-1 h-[46px] rounded-pildora bg-cian-claro dark:bg-noche-cian flex-row items-center justify-center gap-[6px]" onPress={() => Linking.openURL(`tel:${t.telefono}`)} accessibilityRole="button" accessibilityLabel="Llamar">
                <Ionicons name="call" size={18} color={c.marca} />
                <Text className="text-[14.5px] font-extrabold text-oscuro dark:text-noche-marca">Llamar</Text>
              </Pressable>
              {wa ? (
                <Pressable className="flex-1 h-[46px] rounded-pildora bg-cian-claro dark:bg-noche-cian flex-row items-center justify-center gap-[6px] bg-[#D1FAE5] dark:bg-noche-exito" onPress={() => Linking.openURL(wa)} accessibilityRole="button" accessibilityLabel="Escribir por WhatsApp">
                  <Ionicons name="logo-whatsapp" size={18} color={colores.exitoOscuro} />
                  <Text className="text-[14.5px] font-extrabold text-oscuro dark:text-noche-marca" style={{ color: colores.exitoOscuro }}>WhatsApp</Text>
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
