import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/build/layouts/Tabs';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colores, degradados } from '../../ui/tokens';
import { useReducirMovimiento } from './movimiento';

/** Ícono de pestaña que salta con resorte al activarse. */
function IconoPestana({ nombre, activa }: { nombre: keyof typeof Ionicons.glyphMap; activa: boolean }) {
  const reducir = useReducirMovimiento();
  const [v] = useState(() => new Animated.Value(activa ? 1 : 0));
  useEffect(() => {
    if (reducir) v.setValue(activa ? 1 : 0);
    else Animated.spring(v, { toValue: activa ? 1 : 0, useNativeDriver: Platform.OS !== 'web', speed: 18, bounciness: 12 }).start();
  }, [activa, reducir, v]);
  return (
    <Animated.View style={{ transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] }) }, { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -2] }) }] }}>
      <Ionicons name={nombre} size={24} color={activa ? '#67E8F9' : colores.blanco} />
    </Animated.View>
  );
}

export type Pestana = { icono: keyof typeof Ionicons.glyphMap; iconoActivo: keyof typeof Ionicons.glyphMap; titulo: string };

type Props = BottomTabBarProps & {
  pestanas: Record<string, Pestana>;
  /** Ruta del botón central elevado (por ejemplo «cobrar»). */
  central?: string;
  onCentral?: () => void;
};

/** Barra inferior flotante oscura con botón central redondo, como la de CrucePass. */
export function BarraInferior({ state, navigateToTab, pestanas, central, onCentral }: Props) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={[estilos.envoltura, { paddingBottom: Math.max(bottom, 10) }]} pointerEvents="box-none">
      <LinearGradient colors={degradados.barra as unknown as [string, string]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={estilos.barra}>
        {state.routes.map((ruta, i) => {
          const p = pestanas[ruta.name];
          if (!p) return null;
          const activa = state.index === i;
          if (ruta.name === central) {
            return (
              <Pressable
                key={ruta.key}
                onPress={onCentral}
                accessibilityRole="button"
                accessibilityLabel={p.titulo}
                style={estilos.item}
              >
                <View style={estilos.anillo}>
                  <LinearGradient colors={degradados.acento as unknown as [string, string]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={estilos.central}>
                    <Ionicons name={p.icono} size={30} color={colores.blanco} />
                  </LinearGradient>
                </View>
                <Text style={[estilos.texto, { marginTop: 2 }]}>{p.titulo}</Text>
              </Pressable>
            );
          }
          return (
            <Pressable
              key={ruta.key}
              onPress={() => {
                if (!activa) navigateToTab(ruta.key);
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: activa }}
              accessibilityLabel={p.titulo}
              style={estilos.item}
            >
              <IconoPestana nombre={activa ? p.iconoActivo : p.icono} activa={activa} />
              <Text style={[estilos.texto, activa && estilos.textoActivo]} numberOfLines={1}>
                {p.titulo}
              </Text>
            </Pressable>
          );
        })}
      </LinearGradient>
    </View>
  );
}

const estilos = StyleSheet.create({
  envoltura: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 12 },
  barra: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 70,
    borderRadius: 30,
    paddingBottom: 10,
    shadowColor: '#0F172A',
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 12,
  },
  item: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 2 },
  texto: { color: colores.blanco, fontSize: 11.5, fontWeight: '700' },
  textoActivo: { color: '#67E8F9' },
  anillo: { width: 68, height: 68, borderRadius: 34, backgroundColor: colores.blanco, alignItems: 'center', justifyContent: 'center', marginTop: -34 },
  central: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center' },
});
