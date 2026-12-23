import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Dosis } from '../../db/tipos';
import { estadoDosis } from '../../lib/carnet';
import { fechaCorta, hoyISO } from '../../lib/fechas';
import { colores, espacios } from '../../ui/tokens';
import { Pulsa } from '../ui';
import { ChipEstado } from './ChipEstado';
import { Miniatura } from './Miniatura';

type Props = {
  d: Dosis;
  /** Texto arriba del nombre (por ejemplo, la mascota en los recordatorios). */
  titulo?: string;
  onPress?: () => void;
  derecha?: ReactNode;
};

/** Fila del carnet: tipo de tratamiento, producto, fecha y lote, y estado de la próxima dosis. */
export function FilaDosis({ d, titulo, onPress, derecha }: Props) {
  const estado = estadoDosis(d, hoyISO());
  const cuerpo = (
    <View style={estilos.interior}>
      <Miniatura tipo={d.tipo} tamano={48} />
      <View style={estilos.textos}>
        {titulo ? (
          <Text style={estilos.titulo} numberOfLines={1}>
            {titulo}
          </Text>
        ) : null}
        <Text style={[estilos.nombre, d.cumplida ? estilos.apagado : null]} numberOfLines={1}>
          {d.nombre}
        </Text>
        <Text style={estilos.detalle} numberOfLines={1}>
          Aplicada {fechaCorta(d.fecha)}
          {d.lote ? ` · Lote ${d.lote}` : ''}
        </Text>
        <View style={estilos.filaChip}>
          <ChipEstado estado={estado} />
          {d.proxima && !d.cumplida ? <Text style={estilos.proxima}>Próxima {fechaCorta(d.proxima)}</Text> : null}
        </View>
      </View>
      {derecha ?? (onPress ? <Ionicons name="chevron-forward" size={20} color={colores.gris} /> : null)}
    </View>
  );
  if (!onPress) return <View style={estilos.fila}>{cuerpo}</View>;
  return (
    <Pulsa onPress={onPress} accessibilityLabel={`${titulo ? `${titulo}, ` : ''}${d.nombre}, aplicada el ${fechaCorta(d.fecha)}`} style={estilos.fila}>
      {cuerpo}
    </Pulsa>
  );
}

const estilos = StyleSheet.create({
  fila: { paddingVertical: espacios.m },
  interior: { flexDirection: 'row', alignItems: 'center', gap: espacios.m },
  textos: { flex: 1, minWidth: 0, gap: 2 },
  titulo: { fontSize: 12.5, fontWeight: '800', color: colores.oscuro, textTransform: 'uppercase', letterSpacing: 0.4 },
  nombre: { fontSize: 15.5, fontWeight: '800', color: colores.tinta },
  apagado: { color: colores.gris },
  detalle: { fontSize: 13, color: colores.gris },
  filaChip: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 3 },
  proxima: { fontSize: 12.5, color: colores.tinta, fontWeight: '600' },
});
