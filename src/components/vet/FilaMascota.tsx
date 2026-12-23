import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import type { MascotaLista } from '../../db/tipos';
import { estadoDosis } from '../../lib/carnet';
import { textoEspecie } from '../../lib/catalogo';
import { fechaCorta, hoyISO, relativo } from '../../lib/fechas';
import { useEscalaTexto } from '../../lib/preferencias';
import { colores, espacios } from '../../ui/tokens';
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
    <Pulsa onPress={onPress} onLongPress={onLongPress} delayLongPress={350} accessibilityLabel={`${m.nombre}, ${textoEspecie(m.especie)}${conTutor ? `, de ${m.tutor}` : ''}`} style={estilos.fila}>
      <View style={estilos.interior}>
        <Miniatura especie={m.especie} foto={m.foto} tamano={54} />
        <View style={estilos.textos}>
          <View style={estilos.filaNombre}>
            <Text style={[estilos.nombre, { fontSize: 16 * escala }]} numberOfLines={1}>
              {m.nombre}
            </Text>
            {favorita ? <Ionicons name="star" size={15} color={colores.acento} accessibilityLabel="Favorita" /> : null}
          </View>
          <Text style={[estilos.detalle, { fontSize: 13 * escala }]} numberOfLines={1}>
            {[textoEspecie(m.especie), m.raza, conTutor ? m.tutor : null].filter(Boolean).join(' · ')}
          </Text>
          <View style={estilos.filaChip}>
            <ChipEstado estado={chip} texto={estado === 'hoy' ? 'Toca hoy' : undefined} />
            {m.proxima ? (
              <Text style={estilos.proxima} numberOfLines={1}>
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

const estilos = StyleSheet.create({
  fila: { paddingVertical: espacios.m },
  interior: { flexDirection: 'row', alignItems: 'center', gap: espacios.m },
  textos: { flex: 1, minWidth: 0, gap: 3 },
  filaNombre: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  nombre: { flexShrink: 1, fontSize: 16, fontWeight: '800', color: colores.tinta },
  detalle: { fontSize: 13, color: colores.gris },
  filaChip: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 2 },
  proxima: { fontSize: 12, color: colores.gris, flexShrink: 1 },
});
