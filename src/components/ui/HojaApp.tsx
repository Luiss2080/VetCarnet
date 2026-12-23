import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Image, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useEscalaTexto } from '../../lib/preferencias';
import { ANCHO_HOJA } from '../../ui/responsivo';
import { colores, espacios, radios } from '../../ui/tokens';
import { IconoMarca, type VarianteIcono } from './IconoMarca';
import { useReducirMovimiento } from './movimiento';
import { Pulsa } from './Pulsa';

export type OpcionHojaDatos = {
  icono: keyof typeof Ionicons.glyphMap;
  texto: string;
  detalle?: string;
  onPress?: () => void;
  /** Acción destructiva (se pinta en rojo). */
  peligro?: boolean;
  /** Imagen de catálogo en lugar del ícono (por ejemplo, la especie). */
  imagen?: ImageSourcePropType;
  variante?: VarianteIcono;
  /** Elemento a la derecha en lugar de la flecha (por ejemplo, un chip o un monto). */
  derecha?: ReactNode;
  /** Marcada (para listas de selección). */
  marcada?: boolean;
};

/** Fila de opción con ícono de marca, texto, detalle y flecha. */
export function OpcionHoja({ icono, texto, detalle, onPress, peligro, imagen, variante, derecha, marcada }: OpcionHojaDatos) {
  const escala = useEscalaTexto();
  const cuerpo = (
    <>
      {peligro ? (
        <View style={estilos.iconoPeligro}>
          <Ionicons name={icono} size={22} color={colores.peligro} />
        </View>
      ) : imagen ? (
        <View style={estilos.cajaImagen}>
          <Image source={imagen} style={estilos.imagen} resizeMode="contain" accessibilityIgnoresInvertColors />
        </View>
      ) : (
        <IconoMarca icono={icono} tamano={44} variante={variante} />
      )}
      <View style={estilos.textos}>
        <Text style={[estilos.texto, { fontSize: 15.5 * escala }, peligro && { color: colores.peligro }]} numberOfLines={1}>
          {texto}
        </Text>
        {detalle ? (
          <Text style={[estilos.detalle, { fontSize: 13 * escala }]} numberOfLines={2}>
            {detalle}
          </Text>
        ) : null}
      </View>
      {derecha ?? (marcada !== undefined ? (
        <Ionicons name={marcada ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={marcada ? colores.acento : colores.linea} />
      ) : onPress ? (
        <Ionicons name="chevron-forward" size={20} color={colores.gris} />
      ) : null)}
    </>
  );
  if (!onPress) return <View style={estilos.opcion}>{cuerpo}</View>;
  return (
    <Pulsa
      onPress={onPress}
      accessibilityLabel={detalle ? `${texto}. ${detalle}` : texto}
      accessibilityState={marcada !== undefined ? { selected: marcada } : undefined}
      style={estilos.opcion}
    >
      {cuerpo}
    </Pulsa>
  );
}

/** Separador fino entre opciones dentro de una hoja. */
export function Separador() {
  return <View style={estilos.separador} />;
}

type PropsBase = {
  visible: boolean;
  titulo: string;
  onCerrar: () => void;
  children: ReactNode;
  /** Texto del botón de abajo; por defecto «Cancelar». Pasa null para ocultarlo. */
  textoCerrar?: string | null;
};

/** Hoja inferior que sube con resorte y baja al cerrarse; en tableta queda centrada con ancho máximo. */
export function HojaBase({ visible, titulo, onCerrar, children, textoCerrar = 'Cancelar' }: PropsBase) {
  const { bottom } = useSafeAreaInsets();
  const reducir = useReducirMovimiento();
  const [montada, setMontada] = useState(visible);
  const [y] = useState(() => new Animated.Value(1));
  const nativo = Platform.OS !== 'web';

  useEffect(() => {
    if (visible) {
      setMontada(true);
      if (reducir) y.setValue(0);
      else Animated.spring(y, { toValue: 0, useNativeDriver: nativo, damping: 18, stiffness: 180, mass: 0.9 }).start();
    } else if (montada) {
      if (reducir) {
        y.setValue(1);
        setMontada(false);
      } else Animated.timing(y, { toValue: 1, duration: 200, useNativeDriver: nativo }).start(() => setMontada(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, reducir]);

  if (!montada) return null;
  return (
    <Modal visible transparent animationType="none" onRequestClose={onCerrar}>
      <View style={estilos.contenedor}>
        <Animated.View style={[estilos.velo, { opacity: y.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onCerrar} accessibilityLabel="Cerrar" accessibilityRole="button" />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          style={[estilos.hoja, { paddingBottom: bottom + espacios.l, transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [0, 600] }) }] }]}
        >
          <View style={estilos.asa} />
          <Text accessibilityRole="header" style={estilos.titulo}>
            {titulo}
          </Text>
          {children}
          {textoCerrar ? (
            <Pressable accessibilityRole="button" onPress={onCerrar} style={estilos.cancelar}>
              <Text style={estilos.textoCancelar}>{textoCerrar}</Text>
            </Pressable>
          ) : null}
        </Animated.View>
      </View>
    </Modal>
  );
}

type Props = {
  visible: boolean;
  titulo: string;
  opciones: OpcionHojaDatos[];
  onCerrar: () => void;
};

/** Hoja inferior con opciones. Tocar fuera o «Cancelar» la cierra. */
export function HojaApp({ visible, titulo, opciones, onCerrar }: Props) {
  return (
    <HojaBase visible={visible} titulo={titulo} onCerrar={onCerrar}>
      <ScrollView style={{ maxHeight: 460 }}>
        {opciones.map((o, i) => (
          <OpcionHoja
            key={o.texto + i}
            {...o}
            onPress={() => {
              onCerrar();
              o.onPress?.();
            }}
          />
        ))}
      </ScrollView>
    </HojaBase>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, justifyContent: 'flex-end' },
  velo: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15,23,42,0.45)' },
  hoja: {
    width: '100%',
    maxWidth: ANCHO_HOJA,
    alignSelf: 'center',
    maxHeight: '92%',
    backgroundColor: colores.blanco,
    borderTopLeftRadius: radios.tarjeta,
    borderTopRightRadius: radios.tarjeta,
    paddingHorizontal: espacios.xl,
    paddingTop: espacios.m,
  },
  asa: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: colores.linea },
  titulo: { fontSize: 18, fontWeight: '800', color: colores.tinta, marginVertical: espacios.l },
  opcion: { flexDirection: 'row', alignItems: 'center', minHeight: 60, paddingVertical: espacios.s },
  iconoPeligro: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#FEE2E2', alignItems: 'center', justifyContent: 'center' },
  cajaImagen: { width: 52, height: 52, borderRadius: radios.icono, backgroundColor: colores.cianSuave, alignItems: 'center', justifyContent: 'center' },
  imagen: { width: 46, height: 46 },
  textos: { flex: 1, marginLeft: espacios.m, marginRight: espacios.s },
  texto: { fontSize: 15.5, fontWeight: '800', color: colores.tinta },
  detalle: { fontSize: 13, color: colores.gris, marginTop: 2 },
  separador: { height: 1, backgroundColor: colores.linea, marginLeft: 56 },
  cancelar: { marginTop: espacios.m, alignItems: 'center', paddingVertical: 14 },
  textoCancelar: { fontSize: 15, fontWeight: '800', color: colores.secundario },
});
