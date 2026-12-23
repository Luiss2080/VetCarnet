import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import { useTema } from '../../ui/tema';
import { Text } from './Texto';

export type TonoChip = 'aviso' | 'peligro' | 'exito' | 'info' | 'neutro';

const TONOS: Record<TonoChip, { fondo: string; borde: string; texto: string }> = {
  aviso: { fondo: '#FEF3C7', borde: '#FDE68A', texto: '#92400E' },
  peligro: { fondo: '#FEE2E2', borde: '#FECACA', texto: '#B91C1C' },
  exito: { fondo: '#D1FAE5', borde: '#A7F3D0', texto: '#047857' },
  info: { fondo: '#CFFAFE', borde: '#A5F3FC', texto: '#155E75' },
  neutro: { fondo: '#F1F5F9', borde: '#E2E8F0', texto: '#334155' },
};

/** Los mismos tonos para el tema oscuro: fondo apagado y texto claro. */
const TONOS_OSCUROS: Record<TonoChip, { fondo: string; borde: string; texto: string }> = {
  aviso: { fondo: '#3A2E10', borde: '#6B5417', texto: '#FCD34D' },
  peligro: { fondo: '#3B1A1E', borde: '#6B2A30', texto: '#FCA5A5' },
  exito: { fondo: '#123A30', borde: '#1F5C4B', texto: '#6EE7B7' },
  info: { fondo: '#163642', borde: '#24576A', texto: '#67E8F9' },
  neutro: { fondo: '#1E2F38', borde: '#2E4450', texto: '#CBD5E1' },
};

type Props = { texto: string; tono: TonoChip; icono?: keyof typeof Ionicons.glyphMap };

/** Etiqueta de estado en píldora (no depende solo del color: siempre lleva texto). */
export function Chip({ texto, tono, icono }: Props) {
  const { oscuro } = useTema();
  const t = (oscuro ? TONOS_OSCUROS : TONOS)[tono];
  return (
    <View className="flex-row items-center gap-[4px] px-[10px] py-[4px] rounded-pildora border self-start" style={{ backgroundColor: t.fondo, borderColor: t.borde }}>
      {icono ? <Ionicons name={icono} size={13} color={t.texto} /> : null}
      <Text className="text-[12px] font-bold" style={{ color: t.texto }} numberOfLines={1}>
        {texto}
      </Text>
    </View>
  );
}
