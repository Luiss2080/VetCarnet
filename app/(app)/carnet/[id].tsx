import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Image, Linking, Platform, StyleSheet, Text, View } from 'react-native';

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
import { colores, espacios } from '../../../src/ui/tokens';

export default function Carnet() {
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
    const [dosis, clinica] = await Promise.all([dosisDeMascota(db, m.id), datosClinica(db, sesion?.titular)]);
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
          <View style={estilos.franja}>
            <Image source={imagenCarnet.marca} style={estilos.ondas} resizeMode="cover" accessibilityIgnoresInvertColors />
            <View style={estilos.filaMarca}>
              <Image source={marca.icono} style={estilos.logo} />
              <View style={{ flex: 1 }}>
                <Text style={estilos.clinica} numberOfLines={1}>
                  {clinica.nombre}
                </Text>
                <Text style={estilos.clinicaDato} numberOfLines={1}>
                  {[clinica.telefono && `Tel. ${clinica.telefono}`, clinica.direccion].filter(Boolean).join(' · ') || 'Carnet de vacunación'}
                </Text>
              </View>
            </View>
          </View>
          <View style={estilos.cinta} />

          <View style={estilos.cuerpo}>
            <View style={estilos.cabeza}>
              <Miniatura especie={mascota.especie} tamano={86} />
              <View style={{ flex: 1 }}>
                <Text style={estilos.etiqueta}>Paciente</Text>
                <Text style={estilos.nombre}>{mascota.nombre}</Text>
                <Text style={estilos.gris}>
                  {textoEspecie(mascota.especie)}
                  {mascota.raza ? ` · ${mascota.raza}` : ''}
                </Text>
              </View>
            </View>
            <View style={estilos.rejilla}>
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
                <View key={e} style={estilos.celda}>
                  <Text style={estilos.etiqueta}>{e}</Text>
                  <Text style={estilos.valor} numberOfLines={1}>
                    {v}
                  </Text>
                </View>
              ))}
            </View>

            <Text style={estilos.seccion}>Registro de dosis</Text>
            {vigentes.length === 0 ? (
              <Aviso plano imagen={vacios.carnet} mensaje="Este carnet todavía no tiene dosis aplicadas." />
            ) : (
              <View style={estilos.tabla}>
                <View style={[estilos.filaTabla, estilos.encabezadoTabla]}>
                  <Text style={[estilos.th, { flex: 1.1 }]}>Fecha</Text>
                  <Text style={[estilos.th, { flex: 2 }]}>Producto · lote</Text>
                  <Text style={[estilos.th, { flex: 1.4 }]}>Próxima</Text>
                </View>
                {vigentes.map((d, i) => (
                  <View key={i} style={[estilos.filaTabla, i % 2 ? estilos.par : null]}>
                    <Text style={[estilos.td, { flex: 1.1 }]}>{fechaCorta(d.fecha)}</Text>
                    <View style={{ flex: 2 }}>
                      <Text style={[estilos.td, estilos.fuerte]} numberOfLines={1}>
                        {d.nombre}
                      </Text>
                      <Text style={estilos.lote} numberOfLines={1}>
                        {d.lote ? `Lote ${d.lote}` : 'Sin lote'}
                      </Text>
                    </View>
                    <View style={{ flex: 1.4, gap: 3 }}>
                      <Text style={estilos.td}>{d.proxima ? fechaCorta(d.proxima) : '—'}</Text>
                      {d.proxima ? <ChipEstado estado={estadoDosis(d, hoy)} /> : null}
                    </View>
                  </View>
                ))}
              </View>
            )}
            <Text style={estilos.emitido}>Emitido el {fechaLarga(hoy)} · VetCarnet</Text>
          </View>
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  carnet: { overflow: 'hidden' },
  franja: { backgroundColor: colores.profundo, paddingHorizontal: espacios.xl, paddingVertical: espacios.l, overflow: 'hidden' },
  ondas: { position: 'absolute', right: -40, top: 0, bottom: 0, width: 300, opacity: 0.9 },
  filaMarca: { flexDirection: 'row', alignItems: 'center', gap: espacios.m },
  logo: { width: 48, height: 48, borderRadius: 13 },
  clinica: { color: colores.blanco, fontSize: 18, fontWeight: '900' },
  clinicaDato: { color: 'rgba(255,255,255,0.85)', fontSize: 12.5, marginTop: 2 },
  cinta: { height: 5, backgroundColor: colores.acento },
  cuerpo: { padding: espacios.xl, gap: espacios.l },
  cabeza: { flexDirection: 'row', alignItems: 'center', gap: espacios.l },
  etiqueta: { fontSize: 11, color: colores.gris, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  nombre: { fontSize: 26, fontWeight: '900', color: colores.tinta },
  gris: { fontSize: 13.5, color: colores.gris },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: colores.fondo, borderRadius: 16, paddingVertical: espacios.xs },
  celda: { width: '50%', paddingHorizontal: espacios.m, paddingVertical: espacios.s },
  valor: { fontSize: 14.5, fontWeight: '800', color: colores.tinta, marginTop: 2 },
  seccion: { fontSize: 16, fontWeight: '900', color: colores.tinta, borderLeftWidth: 4, borderLeftColor: colores.acento, paddingLeft: 8 },
  tabla: { borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: colores.linea },
  filaTabla: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9, paddingHorizontal: 10, gap: 6 },
  encabezadoTabla: { backgroundColor: colores.cianSuave },
  par: { backgroundColor: '#F8FAFC' },
  th: { fontSize: 11, fontWeight: '800', color: colores.profundo, textTransform: 'uppercase' },
  td: { fontSize: 13, color: colores.tinta },
  fuerte: { fontWeight: '800' },
  lote: { fontSize: 11.5, color: colores.gris },
  emitido: { fontSize: 12, color: colores.gris, textAlign: 'center' },
});
