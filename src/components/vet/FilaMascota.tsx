import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import type { MascotaLista } from '../../db/tipos';
import { estadoDosis } from '../../lib/carnet';
import { textoEspecie } from '../../lib/catalogo';
import { fechaCorta, hoyISO, relativo } from '../../lib/fechas';
import { useEscalaTexto } from '../../lib/preferencias';
import { colores } from '../../ui/tokens';
import { Pulsa } from '../ui';
import { ChipEstado } from './ChipEstado';
import { Miniatura } from './Miniatura';

/** Fila de una mascota: ilustración de la especie, nombre, raza y tutor, y estado del carnet. */
export function FilaMascota({ m, onPress, onLongPress, conTutor = true, favorita }: { m: MascotaLista; onPress: () => void; onLongPress?: () => void; conTutor?: boolean; favorita?: boolean }) {
  const escala = useEscalaTexto();
  const hoy = hoyISO();
  const estado = m.dosis === 0 ? 'sin-dosis' : m.proxima ? estadoDosis({ proxima: m.proxima, cumplida: 0 }, hoy) : 'al-dia';
  const chip = estado === 'hoy' ? 'pronto' : estado === 'sin-proxima' ? 'al-dia' : estado;
  return (
    <Pulsa onPress={onPress} onLongPress={onLongPress} delayLongPress={350} accessibilityLabel={`${m.nombre}, ${textoEspecie(m.especie)}${conTutor ? `, de ${m.tutor}` : ''}`} className="py-[12px]">
      <View className="flex-row items-center gap-[12px]">
        <Miniatura especie={m.especie} foto={m.foto} tamano={54} />
        <View className="flex-1 min-w-[0px] gap-[3px]">
          <View className="flex-row items-center gap-[6px]">
            <Text className="shrink text-[16px] font-extrabold text-tinta" style={{ fontSize: 16 * escala }} numberOfLines={1}>
              {m.nombre}
            </Text>
            {favorita ? <Ionicons name="star" size={15} color={colores.acento} accessibilityLabel="Favorita" /> : null}
          </View>
          <Text className="text-[13px] text-gris" style={{ fontSize: 13 * escala }} numberOfLines={1}>
            {[textoEspecie(m.especie), m.raza, conTutor ? m.tutor : null].filter(Boolean).join(' · ')}
          </Text>
          <View className="flex-row items-center gap-[6px] flex-wrap mt-[2px]">
            <ChipEstado estado={chip} texto={estado === 'hoy' ? 'Toca hoy' : undefined} />
            {m.proxima ? (
              <Text className="text-[12px] text-gris shrink" numberOfLines={1}>
                {m.proxima_nombre} · {relativo(m.proxima, hoy).toLowerCase()} ({fechaCorta(m.proxima)})
              </Text>
            ) : null}
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colores.gris} />
      </View>
    </Pulsa>
  );
}
