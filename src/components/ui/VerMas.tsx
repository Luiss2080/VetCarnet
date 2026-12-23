import { Ionicons } from '@expo/vector-icons';
import { Text } from 'react-native';

import { siguienteTanda } from '../../lib/listas';
import { colores } from '../../ui/tokens';
import { Pulsa } from './Pulsa';

/** Botón al pie de una lista larga: agrega la siguiente tanda de filas. No se muestra si no quedan. */
export function VerMas({ quedan, onPress, cosa = 'registros' }: { quedan: number; onPress: () => void; cosa?: string }) {
  if (quedan <= 0) return null;
  const mas = siguienteTanda(quedan);
  return (
    <Pulsa
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ver ${mas} ${cosa} más; quedan ${quedan}`}
      className="flex-row items-center justify-center gap-[8px] min-h-[48px] rounded-pildora border-[1.5px] border-borde-cian bg-cian-suave px-[16px]"
    >
      <Ionicons name="chevron-down-circle" size={20} color={colores.oscuro} />
      <Text className="text-[14px] font-extrabold text-profundo">
        Ver {mas} más · quedan {quedan}
      </Text>
    </Pulsa>
  );
}
