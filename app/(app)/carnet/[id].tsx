import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Image, Linking, Platform, StyleSheet, View } from 'react-native';

import { Aparece, Aviso, BotonContorno, BotonDegradado, Cargando, EncabezadoApp, Hoja, Pantalla, useDialogos } from '../../../src/components/ui';
import { ChipEstado, Miniatura } from '../../../src/components/vet';
import { datosClinica } from '../../../src/db/ajustes';
import { dosisDeMascota } from '../../../src/db/dosis';
import { obtenerMascota } from '../../../src/db/mascotas';
import { useDatos } from '../../../src/hooks/useDatos';
import { estadoDosis } from '../../../src/lib/carnet';
import { htmlCarnet, textoCarnet, type DatosCarnet } from '../../../src/lib/carnetPdf';
import { textoEspecie, textoSexo } from '../../../src/lib/catalogo';
import { edad, fechaCorta, fechaLarga, hoyISO } from '../../../src/lib/fechas';
import { formatearPeso } from '../../../src/lib/format';
import { enlaceWhatsApp } from '../../../src/lib/mensajes';
import { volver } from '../../../src/lib/navegacion';
import { useSesion } from '../../../src/lib/sesion';
import { carnet as imagenCarnet, marca, vacios } from '../../../src/ui/imagenes';
import { useTema } from '../../../src/ui/tema';
import { colores, espacios } from '../../../src/ui/tokens';
import { Text } from '../../../src/components/ui/Texto';

export default function Carnet() {
  const { c } = useTema();
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const [generando, setGenerando] = useState(false);
  const hoy = hoyISO();

  const { datos, error, recargar } = useDatos(async (): Promise<DatosCarnet | false> => {
    const m = await obtenerMascota(db, Number(id));
    if (!m || (sesion?.rol === 'tutor' && m.dueno_id !== sesion.duenoId)) return false;
    const [dosis, clinica] = await Promise.all([dosisDeMascota(db, m.id), datosClinica(db)]);
    return { clinica, mascota: m, dosis: [...dosis].reverse(), hoy };
  }, [db, id, sesion?.rol, sesion?.duenoId, hoy]);

  const atras = () => volver(router);
  if (error || !datos) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Carnet" onAtras={atras} />}>
        {error ? (
          <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
        ) : datos === false ? (
          <Aviso imagen={vacios.busqueda} titulo="No encontramos este carnet" mensaje="Puede que la mascota se haya borrado." accion="Volver" onAccion={atras} />
        ) : (
          <Cargando />
        )}
      </Pantalla>
    );
  }

  const { mascota, dosis, clinica } = datos;
  const vigentes = dosis.filter((d) => !d.cumplida);

  async function compartirPdf() {
    setGenerando(true);
    try {
      const html = htmlCarnet(datos as DatosCarnet);
      if (Platform.OS === 'web') {
        await Print.printAsync({ html });
        return;
      }
      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: `Carnet de ${mascota.nombre}`, UTI: 'com.adobe.pdf' });
      } else {
        await dialogos.avisar({ titulo: 'PDF listo', mensaje: 'Este teléfono no permite compartir archivos; el PDF quedó guardado en la app.', tipo: 'info' });
      }
    } catch (e) {
      console.error(e);
      await dialogos.avisar({ titulo: 'No se pudo generar el PDF', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGenerando(false);
    }
  }

  async function enviarTexto() {
    const texto = textoCarnet(datos as DatosCarnet);
    const url = enlaceWhatsApp(sesion?.rol === 'tutor' ? clinica.telefono : mascota.telefono, texto) ?? `https://wa.me/?text=${encodeURIComponent(texto)}`;
    Linking.openURL(url).catch(() => dialogos.avisar({ titulo: 'No se pudo abrir WhatsApp', mensaje: 'Revisa que esté instalado.', tipo: 'error' }));
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Carnet de vacunas" subtitulo={`${mascota.nombre} · ${clinica.nombre}`} onAtras={atras} />}
      pie={
        <View style={{ gap: espacios.s }}>
          <BotonDegradado texto={Platform.OS === 'web' ? 'Imprimir o guardar PDF' : 'Compartir PDF'} icono="document-text-outline" onPress={compartirPdf} cargando={generando} />
          <BotonContorno texto="Enviar resumen por WhatsApp" icono="logo-whatsapp" onPress={enviarTexto} />
        </View>
      }
    >
      <Aparece>
        <Hoja relleno={0} style={estilos.carnet}>
          <View className="bg-profundo px-[20px] py-[16px] overflow-hidden">
            <Image source={imagenCarnet.marca} style={estilos.ondas} resizeMode="cover" accessibilityIgnoresInvertColors />
            <View className="flex-row items-center gap-[12px]">
              <Image source={marca.icono} style={estilos.logo} />
              <View style={{ flex: 1 }}>
                <Text className="text-white text-[18px] font-black" numberOfLines={1}>
                  {clinica.nombre}
                </Text>
                <Text className="text-[rgba(255,255,255,0.85)] text-[12.5px] mt-[2px]" numberOfLines={1}>
                  {[clinica.telefono && `Tel. ${clinica.telefono}`, clinica.direccion].filter(Boolean).join(' · ') || 'Carnet de vacunación'}
                </Text>
              </View>
            </View>
          </View>
          <View className="h-[5px] bg-acento" />

          <View className="p-[20px] gap-[16px]">
            <View className="flex-row items-center gap-[16px]">
              <Miniatura especie={mascota.especie} tamano={86} />
              <View style={{ flex: 1 }}>
                <Text className="text-[11px] text-gris dark:text-noche-gris font-extrabold uppercase tracking-[0.5px]">Paciente</Text>
                <Text className="text-[26px] font-black text-tinta dark:text-noche-tinta">{mascota.nombre}</Text>
                <Text className="text-[13.5px] text-gris dark:text-noche-gris">
                  {textoEspecie(mascota.especie)}
                  {mascota.raza ? ` · ${mascota.raza}` : ''}
                </Text>
              </View>
            </View>
            <View className="flex-row flex-wrap bg-fondo dark:bg-noche-fondo rounded-campo py-[4px]">
              {(
                [
                  ['Sexo', textoSexo(mascota.sexo)],
                  ['Edad', edad(mascota.nacimiento, hoy)],
                  ['Peso', formatearPeso(mascota.peso)],
                  ['Color', mascota.color || 'Sin dato'],
                  ['Tutor/a', mascota.tutor],
                  ['Teléfono', mascota.telefono || 'Sin dato'],
                ] as const
              ).map(([e, v]) => (
                <View key={e} className="w-[50%] px-[12px] py-[8px]">
                  <Text className="text-[11px] text-gris dark:text-noche-gris font-extrabold uppercase tracking-[0.5px]">{e}</Text>
                  <Text className="text-[14.5px] font-extrabold text-tinta dark:text-noche-tinta mt-[2px]" numberOfLines={1}>
                    {v}
                  </Text>
                </View>
              ))}
            </View>

            <Text className="text-[16px] font-black text-tinta dark:text-noche-tinta border-l-[4px] pl-[8px]" style={estilos.seccion}>Registro de dosis</Text>
            {vigentes.length === 0 ? (
              <Aviso plano imagen={vacios.carnet} mensaje="Este carnet todavía no tiene dosis aplicadas." />
            ) : (
              <View className="rounded-icono overflow-hidden border border-linea dark:border-noche-linea">
                <View className="flex-row items-center py-[9px] px-[10px] gap-[6px] bg-cian-suave dark:bg-noche-suave">
                  <Text className="text-[11px] font-extrabold text-profundo dark:text-noche-marca uppercase" style={{ flex: 1.1 }}>Fecha</Text>
                  <Text className="text-[11px] font-extrabold text-profundo dark:text-noche-marca uppercase" style={{ flex: 2 }}>Producto · lote</Text>
                  <Text className="text-[11px] font-extrabold text-profundo dark:text-noche-marca uppercase" style={{ flex: 1.4 }}>Próxima</Text>
                </View>
                {vigentes.map((d, i) => (
                  <View key={i} style={[estilos.filaTabla, i % 2 ? { backgroundColor: c.suave } : null]}>
                    <Text className="text-[13px] text-tinta dark:text-noche-tinta" style={{ flex: 1.1 }}>{fechaCorta(d.fecha)}</Text>
                    <View style={{ flex: 2 }}>
                      <Text className="text-[13px] text-tinta dark:text-noche-tinta font-extrabold" numberOfLines={1}>
                        {d.nombre}
                      </Text>
                      <Text className="text-[11.5px] text-gris dark:text-noche-gris" numberOfLines={1}>
                        {d.lote ? `Lote ${d.lote}` : 'Sin lote'}
                      </Text>
                    </View>
                    <View style={{ flex: 1.4, gap: 3 }}>
                      <Text className="text-[13px] text-tinta dark:text-noche-tinta">{d.proxima ? fechaCorta(d.proxima) : '—'}</Text>
                      {d.proxima ? <ChipEstado estado={estadoDosis(d, hoy)} /> : null}
                    </View>
                  </View>
                ))}
              </View>
            )}
            <Text className="text-[12px] text-gris dark:text-noche-gris text-center">Emitido el {fechaLarga(hoy)} · VetCarnet</Text>
          </View>
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  carnet: { overflow: 'hidden' },
  ondas: { position: 'absolute', right: -40, top: 0, bottom: 0, width: 300, opacity: 0.9 },
  logo: { width: 48, height: 48, borderRadius: 13 },
  seccion: { borderLeftColor: colores.acento },
  filaTabla: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9, paddingHorizontal: 10, gap: 6 },
});
