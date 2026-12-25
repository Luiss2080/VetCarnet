import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';

import { Aparece, Aviso, BotonDegradado, Cargando, Chip, Chips, EncabezadoApp, Hoja, Pantalla, Separador, TituloSeccion, useDialogos, VerMas } from '../../src/components/ui';
import { FilaDosis, Restringido } from '../../src/components/vet';
import { datosClinica } from '../../src/db/ajustes';
import { dosisPendientes, marcarAvisado } from '../../src/db/dosis';
import type { DosisConMascota } from '../../src/db/tipos';
import { useDatos } from '../../src/hooks/useDatos';
import { useTanda } from '../../src/hooks/useTanda';
import { agruparRecordatorios } from '../../src/lib/carnet';
import { hoyISO, relativo, sumarDias } from '../../src/lib/fechas';
import { armarMensaje, enlaceWhatsApp } from '../../src/lib/mensajes';
import { usePreferencias } from '../../src/lib/preferencias';
import { volver } from '../../src/lib/navegacion';
import { estadoPermiso, pedirPermiso, reprogramarAvisos, type EstadoPermiso } from '../../src/lib/notificaciones';
import { vacios } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';
import { Text } from '../../src/components/ui/Texto';
import { useTema } from '../../src/ui/tema';

type Rango = '7' | '14' | '30';

export default function PantallaRecordatorios() {
  return (
    <Restringido accion="verRecordatorios" titulo="Recordatorios">
      <Recordatorios />
    </Restringido>
  );
}

function Recordatorios() {
  const { c } = useTema();
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const { diasRecordatorio } = usePreferencias();
  const [rango, setRango] = useState<Rango>(String(diasRecordatorio) as Rango);
  const [permiso, setPermiso] = useState<EstadoPermiso | null>(null);
  const hoy = hoyISO();
  const { datos, error, recargar } = useDatos(async () => {
    const [lista, clinica] = await Promise.all([dosisPendientes(db, { hasta: sumarDias(hoy, 30) }), datosClinica(db)]);
    return { lista, clinica };
  }, [db, hoy]);

  useEffect(() => {
    estadoPermiso().then(setPermiso);
  }, []);

  async function activarAvisos() {
    const p = await pedirPermiso();
    setPermiso(p);
    if (p === 'concedido' && datos) {
      const n = await reprogramarAvisos(db, datos.clinica.avisos);
      dialogos.avisar({ titulo: 'Avisos activados', mensaje: `Programamos ${n} ${n === 1 ? 'aviso' : 'avisos'} para los próximos 60 días (a las 9:00 del día anterior).`, tipo: 'exito' });
    } else if (p === 'denegado') {
      dialogos.avisar({ titulo: 'Permiso denegado', mensaje: 'Puedes activarlo en los ajustes del teléfono. Mientras tanto, revisa esta lista cada día.', tipo: 'aviso' });
    }
  }

  async function avisar(d: DosisConMascota) {
    if (!datos) return;
    const texto = armarMensaje(datos.clinica.plantilla, { tutor: d.tutor, mascota: d.mascota, vacuna: d.nombre, fecha: d.proxima!, clinica: datos.clinica.nombre });
    const url = enlaceWhatsApp(d.telefono, texto);
    if (!url) {
      const ir = await dialogos.confirmar({ titulo: 'Sin teléfono', mensaje: `${d.tutor} no tiene un teléfono válido. ¿Quieres agregarlo?`, tipo: 'aviso', textoAceptar: 'Editar tutor' });
      if (ir) router.push({ pathname: '/tutor-form', params: { id: d.dueno_id } });
      return;
    }
    await Linking.openURL(url).catch(() => undefined);
    await marcarAvisado(db, d.id);
    recargar();
  }

  const grupos = datos ? agruparRecordatorios(datos.lista, hoy, Number(rango)) : null;
  const total = grupos ? grupos.vencidas.length + grupos.hoy.length + grupos.proximas.length : 0;
  // Por tandas de 40 entre las tres secciones, en orden: vencidas, hoy y próximas.
  const { visibles: enPantalla, quedan, verMas } = useTanda(grupos ? [...grupos.vencidas, ...grupos.hoy, ...grupos.proximas] : [], rango);
  const mostradas = new Set(enPantalla.map((d) => d.id));

  const seccion = (titulo: string, subtitulo: string, completa: DosisConMascota[], indice: number) => {
    const lista = completa.filter((d) => mostradas.has(d.id));
    return lista.length === 0 ? null : (
      <>
        <Aparece indice={indice}>
          <TituloSeccion titulo={`${titulo} · ${completa.length}`} subtitulo={subtitulo} />
        </Aparece>
        <Aparece indice={indice + 1}>
          <Hoja relleno={espacios.m}>
            {lista.map((d, i) => (
              <View key={d.id}>
                {i > 0 ? <Separador /> : null}
                <FilaDosis
                  d={d}
                  titulo={`${d.mascota} · ${d.tutor}`}
                  onPress={() => router.push({ pathname: '/dosis/[id]', params: { id: d.id } })}
                  derecha={
                    <View className="items-center gap-[4px]">
                      <Pressable onPress={() => avisar(d)} accessibilityRole="button" accessibilityLabel={`Avisar a ${d.tutor} por WhatsApp`} className="w-[44px] h-[44px] rounded-[22px] bg-[#D1FAE5] dark:bg-noche-exito items-center justify-center">
                        <Ionicons name="logo-whatsapp" size={22} color={colores.exitoOscuro} />
                      </Pressable>
                      <Text className="text-[11px] font-bold text-gris dark:text-noche-gris max-w-[70px] text-center">{relativo(d.proxima!, hoy)}</Text>
                    </View>
                  }
                />
                {d.avisado ? (
                  <View className="ml-[60px] -mt-[6px] mb-[6px]">
                    <Chip tono="exito" icono="checkmark-done" texto={d.avisado === hoy ? 'Avisado hoy' : `Avisado ${relativo(d.avisado, hoy).toLowerCase()}`} />
                  </View>
                ) : null}
              </View>
            ))}
          </Hoja>
        </Aparece>
      </>
    );
  };

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Recordatorios" subtitulo={grupos ? `${total} dosis por avisar` : 'Cargando…'} onAtras={() => volver(router)} />}>
      <Aparece>
        <Hoja style={{ gap: espacios.m }}>
          <Text className="text-[13px] font-bold text-tinta dark:text-noche-tinta ml-[4px]">Mostrar próximos</Text>
          <Chips<Rango>
            etiqueta="Rango de días"
            valor={rango}
            onCambiar={setRango}
            opciones={[
              { valor: '7', texto: '7 días' },
              { valor: '14', texto: '14 días' },
              { valor: '30', texto: '30 días' },
            ]}
          />
          {permiso === 'no-disponible' ? (
            <View className="flex-row gap-[8px] bg-cian-suave dark:bg-noche-suave rounded-icono p-[12px] border border-borde-cian dark:border-noche-borde">
              <Ionicons name="phone-portrait-outline" size={18} color={c.marca} />
              <Text className="flex-1 text-[13px] text-profundo dark:text-noche-marca leading-[18px]">En el teléfono llega un aviso a las 9:00 del día anterior a cada dosis. Aquí tienes la lista para escribir a los tutores.</Text>
            </View>
          ) : permiso && permiso !== 'concedido' ? (
            <BotonDegradado texto="Activar avisos en este teléfono" icono="notifications-outline" onPress={activarAvisos} />
          ) : permiso === 'concedido' ? (
            <View className="flex-row gap-[8px] bg-cian-suave dark:bg-noche-suave rounded-icono p-[12px] border border-borde-cian dark:border-noche-borde">
              <Ionicons name="notifications" size={18} color={c.marca} />
              <Text className="flex-1 text-[13px] text-profundo dark:text-noche-marca leading-[18px]">Avisos activos. Aplicar la dosis cancela el aviso.</Text>
            </View>
          ) : null}
        </Hoja>
      </Aparece>

      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
      ) : !grupos ? (
        <Cargando />
      ) : total === 0 ? (
        <Aparece indice={1}>
          <Aviso imagen={vacios.alDia} titulo="¡Todo al día!" mensaje={`No hay dosis vencidas ni por vencer en los próximos ${rango} días.`} />
        </Aparece>
      ) : (
        <>
          {seccion('Vencidas', 'Ya pasó la fecha: escribe al tutor', grupos.vencidas, 1)}
          {seccion('Hoy', 'Les toca hoy', grupos.hoy, 3)}
          {seccion('Próximas', `En los próximos ${rango} días`, grupos.proximas, 5)}
          <VerMas quedan={quedan} onPress={verMas} cosa="dosis" />
        </>
      )}
    </Pantalla>
  );
}
