import { Image, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';

import { colores, espacios, radios } from '../../ui/tokens';
import { Pulsa } from '../ui';

export type OpcionImagen<T extends string> = { valor: T; texto: string; imagen: ImageSourcePropType };

type Props<T extends string> = {
  etiqueta: string;
  opciones: OpcionImagen<T>[];
  valor: T | '';
  onCambiar: (v: T) => void;
  error?: string;
  /** Tamaño de cada tarjeta. */
  tamano?: number;
};

/** Catálogo visual en cuadrícula (especies, tipos de tratamiento). Pasa de línea si no cabe. */
export function SelectorImagen<T extends string>({ etiqueta, opciones, valor, onCambiar, error, tamano = 92 }: Props<T>) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={estilos.etiqueta}>{etiqueta}</Text>
      <View style={estilos.rejilla} accessibilityRole="radiogroup" accessibilityLabel={etiqueta}>
        {opciones.map((o) => {
          const activa = o.valor === valor;
          return (
            <Pulsa
              key={o.valor}
              accessibilityRole="radio"
              accessibilityState={{ selected: activa }}
              accessibilityLabel={o.texto}
              onPress={() => onCambiar(o.valor)}
              style={[estilos.opcion, { width: tamano }, activa && estilos.activa, error && !valor ? estilos.conError : null]}
            >
              <View style={estilos.centro}>
                <Image source={o.imagen} style={{ width: tamano * 0.62, height: tamano * 0.62 }} resizeMode="contain" />
                <Text style={[estilos.texto, activa && estilos.textoActivo]} numberOfLines={2}>
                  {o.texto}
                </Text>
              </View>
            </Pulsa>
          );
        })}
      </View>
      {error ? <Text style={estilos.error}>{error}</Text> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  etiqueta: { fontSize: 13, fontWeight: '700', color: colores.tinta, marginLeft: 4 },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: espacios.s },
  opcion: { borderRadius: radios.boton, borderWidth: 1.5, borderColor: colores.linea, backgroundColor: colores.blanco, paddingVertical: espacios.s, paddingHorizontal: 4 },
  centro: { alignItems: 'center', gap: 4 },
  activa: { borderColor: colores.secundario, backgroundColor: colores.cianSuave },
  conError: { borderColor: '#FECACA' },
  texto: { fontSize: 12, fontWeight: '700', color: colores.tinta, textAlign: 'center' },
  textoActivo: { color: colores.oscuro },
  error: { color: colores.peligro, fontSize: 12.5, fontWeight: '600', marginLeft: 12 },
});
