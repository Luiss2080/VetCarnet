import { Ionicons } from '@expo/vector-icons';
import { useRef, useState, type ReactNode } from 'react';
import { Animated, PanResponder, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colores, espacios, radios } from '../../ui/tokens';

type AccionDeslizar = { icono: keyof typeof Ionicons.glyphMap; texto: string; color: string; onPress: () => void };

type Props = {
  children: ReactNode;
  /** Acción al deslizar hacia la izquierda (aparece a la derecha). */
  derecha?: AccionDeslizar;
  /** Acción al deslizar hacia la derecha (aparece a la izquierda). */
  izquierda?: AccionDeslizar;
};

const UMBRAL = 80;

/** Fila que se desliza para mostrar una acción; soltar pasado el umbral la ejecuta. También funciona con el mouse. */
export function Deslizable({ children, derecha, izquierda }: Props) {
  const [x] = useState(() => new Animated.Value(0));
  const [lado, setLado] = useState<'izq' | 'der' | null>(null);
  const acciones = useRef({ derecha, izquierda });
  acciones.current = { derecha, izquierda };
  const nativo = Platform.OS !== 'web';

  const volver = () => Animated.spring(x, { toValue: 0, useNativeDriver: nativo, bounciness: 6 }).start(() => setLado(null));

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderMove: (_, g) => {
        const { derecha: d, izquierda: i } = acciones.current;
        const dx = (g.dx < 0 && !d) || (g.dx > 0 && !i) ? 0 : Math.max(-140, Math.min(140, g.dx));
        setLado(dx < 0 ? 'der' : dx > 0 ? 'izq' : null);
        x.setValue(dx);
      },
      onPanResponderRelease: (_, g) => {
        const { derecha: d, izquierda: i } = acciones.current;
        if (g.dx <= -UMBRAL && d) d.onPress();
        else if (g.dx >= UMBRAL && i) i.onPress();
        volver();
      },
      onPanResponderTerminate: volver,
    }),
  ).current;

  const accion = lado === 'der' ? derecha : lado === 'izq' ? izquierda : undefined;
  return (
    <View style={estilos.envoltura}>
      {accion ? (
        <View style={[estilos.fondo, { backgroundColor: accion.color, justifyContent: lado === 'der' ? 'flex-end' : 'flex-start' }]}>
          <Ionicons name={accion.icono} size={22} color={colores.blanco} />
          <Text style={estilos.texto}>{accion.texto}</Text>
        </View>
      ) : null}
      <Animated.View style={[estilos.frente, { transform: [{ translateX: x }] }]} {...pan.panHandlers}>
        {children}
      </Animated.View>
    </View>
  );
}

/** Botones visibles con las mismas acciones, para quien no puede deslizar (accesibilidad y mouse). */
export function AccionesFila({ acciones }: { acciones: AccionDeslizar[] }) {
  return (
    <View style={estilos.acciones}>
      {acciones.map((a) => (
        <Pressable key={a.texto} onPress={a.onPress} accessibilityRole="button" accessibilityLabel={a.texto} hitSlop={6} style={estilos.mini}>
          <Ionicons name={a.icono} size={18} color={a.color} />
        </Pressable>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  envoltura: { borderRadius: radios.campo, overflow: 'hidden' },
  fondo: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: espacios.s, paddingHorizontal: espacios.xl },
  texto: { color: colores.blanco, fontWeight: '800', fontSize: 14 },
  frente: { backgroundColor: colores.blanco },
  acciones: { flexDirection: 'row', gap: 4 },
  mini: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: colores.fondo },
});
