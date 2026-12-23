import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { espacios, tipografia } from '../../ui/tokens';
import { IconoMarca } from './IconoMarca';
import { Text } from './Texto';

type Props = {
  titulo: string;
  /** Línea gris debajo del título. */
  subtitulo?: string;
  /** Con ícono, el título va al lado de un ícono de marca (como «Tu actividad» de CrucePass). */
  icono?: keyof typeof Ionicons.glyphMap;
  /** Texto del enlace a la derecha, por ejemplo «Ver todo». */
  accion?: string;
  onAccion?: () => void;
};

/** Título de sección con la barra vertical de acento o con ícono de marca. */
export function TituloSeccion({ titulo, subtitulo, icono, accion, onAccion }: Props) {
  return (
    <View className="flex-row items-center mt-[4px]">
      {icono ? <IconoMarca icono={icono} tamano={44} variante="marca" /> : <View className="w-[4px] h-[22px] rounded-[2px] bg-acento mr-[8px]" />}
      <View className="flex-1" style={icono && { marginLeft: espacios.m }}>
        <Text accessibilityRole="header" className="text-tinta" style={estilos.titulo}>
          {titulo}
        </Text>
        {subtitulo ? <Text className="text-[13px] text-gris mt-[1px]">{subtitulo}</Text> : null}
      </View>
      {accion && onAccion ? (
        <Pressable accessibilityRole="button" onPress={onAccion} hitSlop={8} className="py-[6px] px-[12px] rounded-pildora bg-cian-suave border border-borde-cian">
          <Text className="text-[13px] font-extrabold text-acento-oscuro">{accion}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  titulo: { ...tipografia.seccion },
});
