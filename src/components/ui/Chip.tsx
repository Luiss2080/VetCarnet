import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import { Text } from './Texto';

export type TonoChip = 'aviso' | 'peligro' | 'exito' | 'info' | 'neutro';

const TONOS: Record<TonoChip, { fondo: string; borde: string; texto: string }> = {
  aviso: { fondo: '#FEF3C7', borde: '#FDE68A', texto: '#92400E' },
  peligro: { fondo: '#FEE2E2', borde: '#FECACA', texto: '#B91C1C' },
  exito: { fondo: '#D1FAE5', borde: '#A7F3D0', texto: '#047857' },
  info: { fondo: '#CFFAFE', borde: '#A5F3FC', texto: '#155E75' },
  neutro: { fondo: '#F1F5F9', borde: '#E2E8F0', texto: '#334155' },
};

type Props = { texto: string; tono: TonoChip; icono?: keyof typeof Ionicons.glyphMap };

/** Etiqueta de estado en píldora (no depende solo del color: siempre lleva texto). */
export function Chip({ texto, tono, icono }: Props) {
  const t = TONOS[tono];
  return (
    <View className="flex-row items-center gap-[4px] px-[10px] py-[4px] rounded-pildora border self-start" style={{ backgroundColor: t.fondo, borderColor: t.borde }}>
      {icono ? <Ionicons name={icono} size={13} color={t.texto} /> : null}
      <Text className="text-[12px] font-bold" style={{ color: t.texto }} numberOfLines={1}>
        {texto}
      </Text>
    </View>
  );
}
