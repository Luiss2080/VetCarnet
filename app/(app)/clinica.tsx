import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { Aparece, BotonDegradado, Campo, Cargando, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { Restringido } from '../../src/components/vet';
import { datosClinica, guardarDatosClinica } from '../../src/db/ajustes';
import { useAvisoCambios } from '../../src/hooks/useAvisoCambios';
import { hoyISO, sumarDias } from '../../src/lib/fechas';
import { armarMensaje } from '../../src/lib/mensajes';
import { volver } from '../../src/lib/navegacion';
import { reprogramarAvisos } from '../../src/lib/notificaciones';
import { useSesion } from '../../src/lib/sesion';
import { validarClinica, type Errores, type FormClinica } from '../../src/lib/validacion';
import { colores, espacios } from '../../src/ui/tokens';

export default function PantallaClinica() {
  return (
    <Restringido accion="datosClinica" titulo="Datos de la clínica">
      <Clinica />
    </Restringido>
  );
}

function Clinica() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const [f, setF] = useState<(FormClinica & { avisos: boolean }) | null>(null);
  const [inicial, setInicial] = useState('');
  const [errores, setErrores] = useState<Errores<FormClinica>>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    datosClinica(db, sesion?.titular).then((d) => {
      setF(d);
      setInicial(JSON.stringify(d));
    });
  }, [db, sesion?.titular]);

  const { permitirSalida } = useAvisoCambios(!!f && JSON.stringify(f) !== inicial && !guardando);
  // Al corregir un campo, su error se borra.
  const set = (k: keyof FormClinica) => (v: string) => {
    setErrores((e) => ({ ...e, [k]: undefined }));
    setF((p) => (p ? { ...p, [k]: v } : p));
  };

  async function guardar() {
    if (!f) return;
    const e = validarClinica(f);
    setErrores(e);
    if (Object.keys(e).length) return;
    setGuardando(true);
    try {
      await guardarDatosClinica(db, f);
      await reprogramarAvisos(db, f.avisos);
      permitirSalida();
      setInicial(JSON.stringify(f));
      await dialogos.avisar({ titulo: 'Guardado correctamente.', mensaje: 'Se usan en el carnet, el PDF y los mensajes a los tutores.', tipo: 'exito' });
      volver(router);
    } catch {
      dialogos.avisar({ titulo: 'No se pudo guardar.', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  const vista = f ? armarMensaje(f.plantilla, { tutor: 'Carlos Ríos', mascota: 'Toby', vacuna: 'Antirrábica', fecha: sumarDias(hoyISO(), 3), clinica: f.nombre }) : '';

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Datos de la clínica" subtitulo="Carnet, PDF y mensajes" onAtras={() => volver(router)} />}
      pie={<BotonDegradado texto="Guardar" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />}
    >
      {!f ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <TituloSeccion titulo="Clínica" />
              <Campo etiqueta="Nombre" icono="business-outline" value={f.nombre} onChangeText={set('nombre')} error={errores.nombre} autoCapitalize="words" />
              <Campo etiqueta="Teléfono" icono="call-outline" value={f.telefono} onChangeText={set('telefono')} error={errores.telefono} keyboardType="phone-pad" ayuda="Los tutores escriben aquí desde su carnet" />
              <Campo etiqueta="Dirección" icono="location-outline" value={f.direccion} onChangeText={set('direccion')} error={errores.direccion} />
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <TituloSeccion titulo="Mensaje de recordatorio" subtitulo="Usa {tutor}, {mascota}, {vacuna}, {fecha} y {clinica}" />
              <Campo etiqueta="Plantilla" icono="chatbubble-ellipses-outline" value={f.plantilla} onChangeText={set('plantilla')} error={errores.plantilla} multiline />
              <View style={estilos.vista}>
                <Text style={estilos.etiqueta}>Así lo recibe el tutor</Text>
                <Text style={estilos.mensaje}>{vista}</Text>
              </View>
            </Hoja>
          </Aparece>
          <Aparece indice={2}>
            <Hoja relleno={espacios.xl} style={estilos.fila}>
              <View style={{ flex: 1 }}>
                <Text style={estilos.titulo}>Avisos en el teléfono</Text>
                <Text style={estilos.gris}>Un aviso a las 9:00 del día anterior a cada dosis</Text>
              </View>
              <Switch
                value={f.avisos}
                onValueChange={(v) => setF((p) => (p ? { ...p, avisos: v } : p))}
                accessibilityLabel="Avisos en el teléfono"
                trackColor={{ true: colores.secundario, false: colores.linea }}
                thumbColor={colores.blanco}
              />
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  vista: { backgroundColor: '#DCFCE7', borderRadius: 16, padding: espacios.m, gap: 4 },
  etiqueta: { fontSize: 11.5, fontWeight: '800', color: colores.exitoOscuro, textTransform: 'uppercase', letterSpacing: 0.4 },
  mensaje: { fontSize: 14, color: colores.tinta, lineHeight: 20 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacios.m },
  titulo: { fontSize: 15.5, fontWeight: '800', color: colores.tinta },
  gris: { fontSize: 13, color: colores.gris },
});
