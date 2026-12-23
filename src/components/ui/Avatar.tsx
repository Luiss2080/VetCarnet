import { Image, StyleSheet, Text, View } from 'react-native';

import { iniciales } from '../../lib/format';
import { colores } from '../../ui/tokens';

type Props = { nombre: string; tamano?: number; claro?: boolean; /** Foto de perfil (data URI); sin ella van las iniciales. */ foto?: string | null };

/** Círculo con las iniciales (sobre la cabecera va translúcido). */
export function Avatar({ nombre, tamano = 44, claro, foto }: Props) {
  const inicial = iniciales(nombre);
  if (foto) {
    return (
      <Image
        source={{ uri: foto }}
        style={[{ width: tamano, height: tamano, borderRadius: tamano / 2 }, claro ? estilos.claro : estilos.oscuro]}
        accessibilityIgnoresInvertColors
        accessibilityElementsHidden
      />
    );
  }
  return (
    <View
      style={[
        estilos.circulo,
        { width: tamano, height: tamano, borderRadius: tamano / 2 },
        claro ? estilos.claro : estilos.oscuro,
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Text style={[estilos.texto, { fontSize: tamano * 0.38, color: claro ? colores.blanco : colores.profundo }]}>{inicial}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  circulo: { alignItems: 'center', justifyContent: 'center' },
  claro: { backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 2, borderColor: 'rgba(255,255,255,0.7)' },
  oscuro: { backgroundColor: colores.cianClaro },
  texto: { fontWeight: '800' },
});
