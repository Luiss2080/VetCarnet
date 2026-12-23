import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Animated, Image, Platform, Pressable, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BotonDegradado } from '../src/components/ui';
import { useReducirMovimiento } from '../src/components/ui/movimiento';
import { cambiarPreferencias } from '../src/lib/preferencias';
import { useSesion } from '../src/lib/sesion';
import { bienvenida, proporcionBienvenida } from '../src/ui/imagenes';
import { useDisposicion } from '../src/ui/responsivo';
import { colores, espacios } from '../src/ui/tokens';

const PASOS = [
  { titulo: 'El carnet siempre a mano', texto: 'Fichas de cada mascota con sus vacunas, lotes y visitas. Compártelo en PDF cuando lo pidan.' },
  { titulo: 'La próxima dosis, calculada', texto: 'Al aplicar una vacuna, VetCarnet sugiere la fecha del refuerzo según el esquema de la especie.' },
  { titulo: 'Turnos y avisos al tutor', texto: 'Recordatorios por WhatsApp, pedidos de turno y avisos dentro de la app. Todo funciona sin internet.' },
];

/** Bienvenida guiada de tres pasos que se ve la primera vez; «Saltar» la cierra. */
export default function Bienvenida() {
  const router = useRouter();
  const sesion = useSesion();
  const { top, bottom } = useSafeAreaInsets();
  const { ancho, tablet } = useDisposicion();
  const reducir = useReducirMovimiento();
  const [paso, setPaso] = useState(0);
  const lista = useRef<{ scrollTo: (o: { x: number; animated: boolean }) => void } | null>(null);
  const [x] = useState(() => new Animated.Value(0));

  async function terminar() {
    await cambiarPreferencias({ bienvenidaVista: true });
    if (sesion) router.back();
    else router.replace('/login');
  }

  function ir(i: number) {
    lista.current?.scrollTo({ x: i * ancho, animated: !reducir });
    setPaso(i);
  }

  function alDesplazar(e: NativeSyntheticEvent<NativeScrollEvent>) {
    const i = Math.round(e.nativeEvent.contentOffset.x / Math.max(ancho, 1));
    if (i !== paso) setPaso(i);
  }

  const anchoImagen = Math.min(ancho - espacios.xxl * 2, tablet ? 560 : 420);
  return (
    <View style={estilos.raiz}>
      <LinearGradient colors={[colores.profundo, colores.oscuro, colores.fondo]} locations={[0, 0.42, 0.75]} style={StyleSheet.absoluteFill} />
      <View style={[estilos.arriba, { paddingTop: top + espacios.m }]}>
        <Text style={estilos.marca}>VetCarnet</Text>
        <Pressable onPress={terminar} accessibilityRole="button" hitSlop={10} style={estilos.saltar}>
          <Text style={estilos.textoSaltar}>Saltar</Text>
        </Pressable>
      </View>
      <Animated.ScrollView
        ref={lista as never}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x } } }], { useNativeDriver: false, listener: alDesplazar })}
        scrollEventThrottle={16}
      >
        {PASOS.map((p, i) => {
          const rango = [(i - 1) * ancho, i * ancho, (i + 1) * ancho];
          const escala = reducir ? 1 : x.interpolate({ inputRange: rango, outputRange: [0.85, 1, 0.85], extrapolate: 'clamp' });
          const opacidad = reducir ? 1 : x.interpolate({ inputRange: rango, outputRange: [0.2, 1, 0.2], extrapolate: 'clamp' });
          return (
            <View key={p.titulo} style={[estilos.pagina, { width: ancho }]}>
              <Animated.View style={{ transform: [{ scale: escala }], opacity: opacidad }}>
                <Image source={bienvenida[i]} style={{ width: anchoImagen, height: anchoImagen / proporcionBienvenida }} resizeMode="contain" accessibilityIgnoresInvertColors />
              </Animated.View>
              <View style={[estilos.textos, { maxWidth: 520 }]}>
                <Text style={estilos.titulo} accessibilityRole="header">
                  {p.titulo}
                </Text>
                <Text style={estilos.texto}>{p.texto}</Text>
              </View>
            </View>
          );
        })}
      </Animated.ScrollView>
      <View style={[estilos.abajo, { paddingBottom: bottom + espacios.xl }]}>
        <View style={estilos.puntos} accessibilityLabel={`Paso ${paso + 1} de ${PASOS.length}`}>
          {PASOS.map((p, i) => {
            const ancho1 = reducir || Platform.OS === 'web' ? (i === paso ? 28 : 10) : x.interpolate({ inputRange: [(i - 1) * ancho, i * ancho, (i + 1) * ancho], outputRange: [10, 28, 10], extrapolate: 'clamp' });
            return (
              <Pressable key={p.titulo} onPress={() => ir(i)} accessibilityRole="button" accessibilityLabel={`Ir al paso ${i + 1}`} hitSlop={6}>
                <Animated.View style={[estilos.punto, { width: ancho1 }, i === paso && estilos.puntoActivo]} />
              </Pressable>
            );
          })}
        </View>
        <BotonDegradado
          texto={paso === PASOS.length - 1 ? 'Empezar' : 'Siguiente'}
          icono={paso === PASOS.length - 1 ? 'checkmark-circle-outline' : 'arrow-forward'}
          variante={paso === PASOS.length - 1 ? 'acento' : 'marca'}
          onPress={() => (paso === PASOS.length - 1 ? terminar() : ir(paso + 1))}
          style={estilos.boton}
        />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: colores.fondo },
  arriba: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: espacios.xl },
  marca: { color: colores.blanco, fontSize: 20, fontWeight: '900' },
  saltar: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.18)' },
  textoSaltar: { color: colores.blanco, fontWeight: '800', fontSize: 14 },
  pagina: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: espacios.xxl, gap: espacios.xxl },
  textos: { alignItems: 'center', gap: espacios.s, backgroundColor: colores.blanco, borderRadius: 24, padding: espacios.xl, alignSelf: 'stretch', marginHorizontal: 'auto' as never },
  titulo: { fontSize: 23, fontWeight: '900', color: colores.tinta, textAlign: 'center' },
  texto: { fontSize: 15, color: colores.gris, textAlign: 'center', lineHeight: 22 },
  abajo: { paddingHorizontal: espacios.xxl, gap: espacios.l, alignItems: 'center' },
  puntos: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  punto: { height: 10, borderRadius: 5, backgroundColor: colores.bordeCian },
  puntoActivo: { backgroundColor: colores.acento },
  boton: { alignSelf: 'stretch', maxWidth: 520, width: '100%', marginHorizontal: 'auto' as never },
});
