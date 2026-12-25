import { Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';

import { colores, espacios, radios } from '../../ui/tokens';
import { Pulsa } from '../ui';
import { Text } from '../ui/Texto';
import { useTema } from '../../ui/tema';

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
  const { c } = useTema();
  return (
    <View style={{ gap: 6 }}>
      <Text className="text-[13px] font-bold text-tinta dark:text-noche-tinta ml-[4px]">{etiqueta}</Text>
      <View className="flex-row flex-wrap gap-[8px]" accessibilityRole="radiogroup" accessibilityLabel={etiqueta}>
        {opciones.map((o) => {
          const activa = o.valor === valor;
          return (
            <Pulsa
              key={o.valor}
              accessibilityRole="radio"
              accessibilityState={{ selected: activa }}
              accessibilityLabel={o.texto}
              onPress={() => onCambiar(o.valor)}
              style={[estilos.opcion, { width: tamano, backgroundColor: c.superficie, borderColor: c.linea }, activa && { borderColor: colores.secundario, backgroundColor: c.suave }, error && !valor ? estilos.conError : null]}
            >
              <View className="items-center gap-[4px]">
                <Image source={o.imagen} style={{ width: tamano * 0.62, height: tamano * 0.62 }} resizeMode="contain" />
                <Text className={`text-[12px] font-bold text-center ${activa ? 'text-oscuro dark:text-noche-marca' : 'text-tinta dark:text-noche-tinta'}`} numberOfLines={2}>
                  {o.texto}
                </Text>
              </View>
            </Pulsa>
          );
        })}
      </View>
      {error ? <Text className="text-peligro dark:text-noche-peligro text-[12.5px] font-semibold ml-[12px]">{error}</Text> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  opcion: { borderRadius: radios.boton, borderWidth: 1.5, borderColor: colores.linea, backgroundColor: colores.blanco, paddingVertical: espacios.s, paddingHorizontal: 4 },
  activa: { borderColor: colores.secundario, backgroundColor: colores.cianSuave },
  conError: { borderColor: '#FECACA' },
});
