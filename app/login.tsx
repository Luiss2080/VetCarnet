import { FontAwesome6, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Aparece, BotonDegradado, Campo, CuentasDemo, Hoja, ImagenAncha, useDialogos, type CuentaDemo } from '../src/components/ui';
import { REDES } from '../src/config/redes';
import { DEMO, sembrarCuentasDemo, sesionDe, verificar } from '../src/db/cuentas';
import { validarCredenciales, type ErroresCuenta } from '../src/lib/cuenta';
import { cargarPreferencias } from '../src/lib/preferencias';
import { abrirSesion, recordarCuenta } from '../src/lib/sesion';
import { cabeceras, marca } from '../src/ui/imagenes';
import { colores, espacios } from '../src/ui/tokens';

/** Cuentas sembradas en la base local para probar cada rol (docs/CREDENCIALES.md). */
const CUENTAS_DEMO: CuentaDemo[] = [
  { etiqueta: 'Veterinaria', detalle: 'Clínica con datos', icono: 'medkit', usuario: DEMO.veterinaria.usuario, clave: DEMO.veterinaria.clave },
  { etiqueta: 'Recepción', detalle: 'Mostrador', icono: 'call', usuario: DEMO.recepcion.usuario, clave: DEMO.recepcion.clave },
  { etiqueta: 'Tutor', detalle: 'Toby y Michi', icono: 'paw', usuario: DEMO.tutor.usuario, clave: DEMO.tutor.clave },
  { etiqueta: 'Nueva', detalle: 'Clínica vacía', icono: 'sparkles', usuario: DEMO.nueva.usuario, clave: DEMO.nueva.clave },
];

const VENTAJAS: { icono: keyof typeof Ionicons.glyphMap; texto: string }[] = [
  { icono: 'cloud-offline-outline', texto: 'Sin internet' },
  { icono: 'notifications-outline', texto: 'Avisos de dosis' },
  { icono: 'share-social-outline', texto: 'Carnet en PDF' },
];

export default function Login() {
  const router = useRouter();
  const dialogos = useDialogos();
  const { top, bottom } = useSafeAreaInsets();
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [recordar, setRecordar] = useState(true);
  const [errores, setErrores] = useState<ErroresCuenta>({});
  const [entrando, setEntrando] = useState(false);

  // La primera vez que se abre la app se muestra la bienvenida guiada.
  useEffect(() => {
    cargarPreferencias()
      .then((p) => {
        if (!p.bienvenidaVista) router.replace('/bienvenida');
      })
      .catch(() => undefined);
  }, [router]);

  useEffect(() => {
    if (__DEV__) sembrarCuentasDemo().catch((e) => console.warn('No se sembraron las cuentas de prueba', e));
  }, []);

  async function entrar() {
    const e = validarCredenciales(usuario, clave);
    setErrores(e);
    if (e.usuario || e.clave) return;
    setEntrando(true);
    try {
      if (__DEV__) await sembrarCuentasDemo();
      const cuenta = await verificar(usuario, clave);
      if (!cuenta) {
        setEntrando(false);
        await dialogos.avisar({ titulo: 'No pudimos entrar', mensaje: 'Usuario o contraseña incorrectos.', tipo: 'error' });
        return;
      }
      await recordarCuenta(recordar ? cuenta.id : null);
      abrirSesion(await sesionDe(cuenta));
      router.replace('/');
    } catch (err) {
      console.error(err);
      setEntrando(false);
      await dialogos.avisar({ titulo: 'Algo salió mal', mensaje: 'No se pudo abrir la base local. Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setEntrando(false);
    }
  }

  function abrirRed(red: (typeof REDES)[number]) {
    if (!red.url) return dialogos.avisar({ titulo: red.etiqueta, mensaje: 'Muy pronto vas a encontrarnos aquí.', icono: 'megaphone-outline' });
    Linking.openURL(red.url);
  }

  return (
    <View style={estilos.raiz}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View>
            <ImagenAncha source={cabeceras.login} proporcion={cabeceras.proporcionLogin} accessibilityIgnoresInvertColors />
            <View
              style={[estilos.marca, { top: top + espacios.xl }]}
              accessible
              accessibilityRole="header"
              accessibilityLabel="VetCarnet. El carnet de vacunas de tus pacientes, siempre al día"
            >
              <View style={estilos.filaMarca}>
                <Image source={marca.icono} style={estilos.logo} />
                <Text style={estilos.nombre}>
                  Vet<Text style={{ color: colores.primario }}>Carnet</Text>
                </Text>
              </View>
              <Text style={estilos.eslogan}>El carnet de vacunas de tus pacientes, siempre al día</Text>
            </View>
          </View>

          <Aparece indice={1} style={estilos.tarjeta}>
            <Hoja relleno={espacios.xxl} style={{ gap: espacios.l }}>
              <View>
                <View style={estilos.filaTitulo}>
                  <View style={estilos.barra} />
                  <Text style={estilos.titulo} accessibilityRole="header">
                    Iniciar sesión
                  </Text>
                </View>
                <Text style={estilos.subtitulo}>Entra a tu clínica o al carnet de tus mascotas</Text>
              </View>

              <Campo
                etiqueta="Usuario"
                icono="person-outline"
                placeholder="Tu usuario"
                value={usuario}
                onChangeText={setUsuario}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                returnKeyType="next"
                error={errores.usuario}
              />
              <Campo
                etiqueta="Contraseña"
                icono="lock-closed-outline"
                placeholder="Tu contraseña"
                value={clave}
                onChangeText={setClave}
                secreto
                autoComplete="password"
                returnKeyType="go"
                onSubmitEditing={entrar}
                error={errores.clave}
              />

              <View style={estilos.opciones}>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: recordar }}
                  onPress={() => setRecordar((v) => !v)}
                  style={estilos.recordar}
                  hitSlop={6}
                >
                  <Ionicons name={recordar ? 'checkbox' : 'square-outline'} size={22} color={colores.secundario} />
                  <Text style={estilos.textoOpcion}>Recordarme</Text>
                </Pressable>
                <Pressable accessibilityRole="link" onPress={() => router.push('/recuperar')} hitSlop={6}>
                  <Text style={estilos.enlace}>¿Olvidaste tu contraseña?</Text>
                </Pressable>
              </View>

              <CuentasDemo
                cuentas={CUENTAS_DEMO}
                elegida={usuario.trim().toLowerCase()}
                onElegir={(c) => {
                  setUsuario(c.usuario);
                  setClave(c.clave);
                  setErrores({});
                }}
              />

              <BotonDegradado texto="Iniciar sesión" icono="log-in-outline" onPress={entrar} cargando={entrando} />

              <View style={estilos.ventajas}>
                {VENTAJAS.map((v) => (
                  <View key={v.texto} style={estilos.ventaja}>
                    <Ionicons name={v.icono} size={15} color={colores.oscuro} />
                    <Text style={estilos.textoVentaja}>{v.texto}</Text>
                  </View>
                ))}
              </View>
            </Hoja>
          </Aparece>

          <View style={estilos.pie}>
            <Text style={estilos.textoPie}>¿Tienes una veterinaria?</Text>
            <Pressable accessibilityRole="button" onPress={() => router.push('/registro')} hitSlop={6}>
              <Text style={estilos.enlace}>Crea tu clínica gratis</Text>
            </Pressable>
          </View>
          <View style={{ flex: 1 }} />
          <View style={estilos.zonaPie}>
            <ImagenAncha source={cabeceras.pieLogin} proporcion={cabeceras.proporcionPie} accessibilityIgnoresInvertColors />
            {/* Continúa el degradado del pie para que el lema y las redes queden sobre el fondo oscuro. */}
            <LinearGradient colors={['#014158', '#0196B5']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ height: 64 + bottom }} />
            <View style={[estilos.sobrePie, { paddingBottom: bottom }]}>
              <Text style={estilos.lemaPie}>Ninguna dosis se pasa de fecha</Text>
              <Text style={estilos.notaPie}>Síguenos en redes</Text>
              <View style={estilos.redes}>
                {REDES.map((r) => (
                  <Pressable key={r.id} onPress={() => abrirRed(r)} accessibilityRole="link" accessibilityLabel={r.etiqueta} style={estilos.red}>
                    <FontAwesome6 name={r.icono} size={16} color={colores.oscuro} />
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: colores.blanco },
  marca: { position: 'absolute', left: espacios.xl, maxWidth: '50%' },
  filaMarca: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 46, height: 46, borderRadius: 13 },
  nombre: { fontSize: 25, fontWeight: '900', color: colores.profundo, letterSpacing: -0.5 },
  eslogan: { marginTop: 6, fontSize: 14, fontWeight: '700', color: colores.tinta, lineHeight: 19 },
  tarjeta: { marginTop: -72, marginHorizontal: espacios.l },
  filaTitulo: { flexDirection: 'row', alignItems: 'center' },
  barra: { width: 4, height: 24, borderRadius: 2, backgroundColor: colores.acento, marginRight: 10 },
  titulo: { fontSize: 24, fontWeight: '900', color: colores.tinta },
  subtitulo: { marginTop: 4, fontSize: 14, color: colores.gris },
  opciones: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  recordar: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  textoOpcion: { fontSize: 14, color: colores.tinta },
  enlace: { fontSize: 14, fontWeight: '800', color: colores.oscuro },
  ventajas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  ventaja: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colores.cianSuave,
    borderWidth: 1,
    borderColor: colores.bordeCian,
  },
  textoVentaja: { fontSize: 12, fontWeight: '700', color: colores.profundo },
  pie: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: espacios.xl, gap: 6, flexWrap: 'wrap' },
  textoPie: { fontSize: 14, color: colores.gris },
  zonaPie: { marginTop: espacios.l },
  sobrePie: { position: 'absolute', left: 0, right: 0, bottom: 0, top: 64, alignItems: 'center', justifyContent: 'center', gap: 6 },
  lemaPie: { color: colores.blanco, fontSize: 15, fontWeight: '800', letterSpacing: 0.2 },
  notaPie: { color: 'rgba(255,255,255,0.85)', fontSize: 12.5 },
  redes: { flexDirection: 'row', gap: 10 },
  red: { width: 38, height: 38, borderRadius: 19, backgroundColor: colores.blanco, alignItems: 'center', justifyContent: 'center' },
});
