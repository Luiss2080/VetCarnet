import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Dosis } from '../../db/tipos';
import { estadoDosis } from '../../lib/carnet';
import { fechaCorta, hoyISO } from '../../lib/fechas';
import { colores } from '../../ui/tokens';
import { Pulsa } from '../ui';
import { ChipEstado } from './ChipEstado';
import { Miniatura } from './Miniatura';
import { Text } from '../ui/Texto';
import { useTema } from '../../ui/tema';

type Props = {
  d: Dosis;
  /** Texto arriba del nombre (por ejemplo, la mascota en los recordatorios). */
  titulo?: string;
  onPress?: () => void;
  derecha?: ReactNode;
};

/** Fila del carnet: tipo de tratamiento, producto, fecha y lote, y estado de la próxima dosis. */
export function FilaDosis({ d, titulo, onPress, derecha }: Props) {
  const { c } = useTema();
  const estado = estadoDosis(d, hoyISO());
  const contenido = (
    <>
      <Miniatura tipo={d.tipo} tamano={48} />
      <View className="flex-1 min-w-[0px] gap-[2px]">
        {titulo ? (
          <Text className="text-[12.5px] font-extrabold text-oscuro dark:text-noche-marca uppercase tracking-[0.4px]" numberOfLines={1}>
            {titulo}
          </Text>
        ) : null}
        <Text style={[estilos.nombre, { color: d.cumplida ? c.gris : c.tinta }]} numberOfLines={1}>
          {d.nombre}
        </Text>
        <Text className="text-[13px] text-gris dark:text-noche-gris" numberOfLines={1}>
          Aplicada {fechaCorta(d.fecha)}
          {d.lote ? ` · Lote ${d.lote}` : ''}
        </Text>
        <View className="flex-row items-center gap-[6px] flex-wrap mt-[3px]">
          <ChipEstado estado={estado} />
          {d.proxima && !d.cumplida ? <Text className="text-[12.5px] text-tinta dark:text-noche-tinta font-semibold">Próxima {fechaCorta(d.proxima)}</Text> : null}
        </View>
      </View>
      {!derecha && onPress ? <Ionicons name="chevron-forward" size={20} color={c.gris} /> : null}
    </>
  );
  // `derecha` (por ejemplo, el botón de WhatsApp) va fuera de la zona tocable: un botón no puede ir dentro de otro.
  return (
    <View className="py-[12px] flex-row items-center gap-[12px]">
      {onPress ? (
        <Pulsa onPress={onPress} accessibilityLabel={`${titulo ? `${titulo}, ` : ''}${d.nombre}, aplicada el ${fechaCorta(d.fecha)}`} className="flex-1 min-w-[0px]">
          <View className="flex-row items-center gap-[12px]">{contenido}</View>
        </Pulsa>
      ) : (
        <View className="flex-row items-center gap-[12px] flex-1 min-w-[0px]">{contenido}</View>
      )}
      {derecha}
    </View>
  );
}

const estilos = StyleSheet.create({
  nombre: { fontSize: 15.5, fontWeight: '800', color: colores.tinta },
  apagado: { color: colores.gris },
});
