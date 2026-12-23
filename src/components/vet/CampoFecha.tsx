import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { aFecha, fechaLarga, hoyISO, nombreMes } from '../../lib/fechas';
import { colores, espacios, radios } from '../../ui/tokens';
import { BotonContorno, Hoja } from '../ui';

type Props = {
  etiqueta: string;
  valor: string;
  onCambiar: (iso: string) => void;
  icono?: keyof typeof Ionicons.glyphMap;
  error?: string;
  ayuda?: string;
  /** Fecha mínima elegible (AAAA-MM-DD). */
  minimo?: string;
  maximo?: string;
  /** Muestra «Quitar fecha». */
  opcional?: boolean;
  placeholder?: string;
};

const DIAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const iso = (a: number, m: number, d: number) => `${a}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

/** Campo de fecha en píldora que abre un calendario propio (igual en Android, iOS y web). */
export function CampoFecha({ etiqueta, valor, onCambiar, icono = 'calendar-outline', error, ayuda, minimo, maximo, opcional, placeholder = 'Elegir fecha' }: Props) {
  const [abierto, setAbierto] = useState(false);
  const base = aFecha(valor || minimo || hoyISO());
  const [mes, setMes] = useState({ a: base.getFullYear(), m: base.getMonth() });

  function abrir() {
    const f = aFecha(valor || minimo || hoyISO());
    setMes({ a: f.getFullYear(), m: f.getMonth() });
    setAbierto(true);
  }

  const mover = (delta: number) =>
    setMes(({ a, m }) => {
      const n = new Date(a, m + delta, 1);
      return { a: n.getFullYear(), m: n.getMonth() };
    });

  const primero = (new Date(mes.a, mes.m, 1).getDay() + 6) % 7;
  const totalDias = new Date(mes.a, mes.m + 1, 0).getDate();
  const celdas: (number | null)[] = [...Array(primero).fill(null), ...Array.from({ length: totalDias }, (_, i) => i + 1)];
  while (celdas.length % 7) celdas.push(null);
  const hoy = hoyISO();
  const fuera = (f: string) => (minimo && f < minimo) || (maximo && f > maximo);

  function elegir(f: string) {
    onCambiar(f);
    setAbierto(false);
  }

  const borde = error ? colores.peligro : colores.linea;
  return (
    <View style={estilos.bloque}>
      <Text style={estilos.etiqueta}>{etiqueta}</Text>
      <Pressable
        onPress={abrir}
        accessibilityRole="button"
        accessibilityLabel={`${etiqueta}: ${valor ? fechaLarga(valor) : 'sin elegir'}`}
        style={[estilos.caja, { borderColor: borde }]}
      >
        <View style={[estilos.circulo, error ? { backgroundColor: '#FEE2E2' } : null]}>
          <Ionicons name={icono} size={18} color={error ? colores.peligro : colores.secundario} />
        </View>
        <Text style={[estilos.valor, !valor && estilos.placeholder]} numberOfLines={1}>
          {valor ? fechaLarga(valor) : placeholder}
        </Text>
        {valor === hoy ? <Text style={estilos.hoy}>Hoy</Text> : null}
        <Ionicons name="chevron-down" size={18} color={colores.gris} />
      </Pressable>
      {error ? (
        <View style={estilos.filaError}>
          <Ionicons name="alert-circle" size={14} color={colores.peligro} />
          <Text style={estilos.error} accessibilityLiveRegion="polite">
            {error}
          </Text>
        </View>
      ) : ayuda ? (
        <Text style={estilos.ayuda}>{ayuda}</Text>
      ) : null}

      <Modal visible={abierto} transparent animationType="fade" onRequestClose={() => setAbierto(false)}>
        <Pressable style={estilos.velo} onPress={() => setAbierto(false)} accessibilityLabel="Cerrar calendario">
          <Pressable onPress={() => undefined} accessible={false}>
            <Hoja relleno={espacios.l} style={{ gap: espacios.m }}>
              <Text style={estilos.tituloModal}>{etiqueta}</Text>
              <View style={estilos.cabeceraMes}>
                <Pressable onPress={() => mover(-1)} accessibilityRole="button" accessibilityLabel="Mes anterior" style={estilos.flecha} hitSlop={6}>
                  <Ionicons name="chevron-back" size={20} color={colores.oscuro} />
                </Pressable>
                <Text style={estilos.mes}>
                  {nombreMes(mes.m).charAt(0).toUpperCase() + nombreMes(mes.m).slice(1)} {mes.a}
                </Text>
                <Pressable onPress={() => mover(1)} accessibilityRole="button" accessibilityLabel="Mes siguiente" style={estilos.flecha} hitSlop={6}>
                  <Ionicons name="chevron-forward" size={20} color={colores.oscuro} />
                </Pressable>
              </View>
              <View style={estilos.semana}>
                {DIAS.map((d, i) => (
                  <Text key={i} style={estilos.diaSemana}>
                    {d}
                  </Text>
                ))}
              </View>
              <View style={estilos.rejilla}>
                {celdas.map((d, i) => {
                  if (d === null) return <View key={i} style={estilos.celda} />;
                  const f = iso(mes.a, mes.m, d);
                  const elegida = f === valor;
                  const inactiva = !!fuera(f);
                  return (
                    <Pressable
                      key={i}
                      disabled={inactiva}
                      onPress={() => elegir(f)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: elegida, disabled: inactiva }}
                      accessibilityLabel={fechaLarga(f)}
                      style={estilos.celda}
                    >
                      <View style={[estilos.dia, f === hoy && estilos.diaHoy, elegida && estilos.diaElegido]}>
                        <Text style={[estilos.textoDia, inactiva && estilos.textoInactivo, elegida && estilos.textoElegido]}>{d}</Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
              <View style={estilos.acciones}>
                {!fuera(hoy) ? <BotonContorno texto="Hoy" icono="today-outline" onPress={() => elegir(hoy)} style={{ flex: 1 }} /> : null}
                {opcional && valor ? (
                  <BotonContorno
                    texto="Quitar"
                    icono="close-circle-outline"
                    peligro
                    onPress={() => {
                      onCambiar('');
                      setAbierto(false);
                    }}
                    style={{ flex: 1 }}
                  />
                ) : null}
              </View>
            </Hoja>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const estilos = StyleSheet.create({
  bloque: { gap: 6 },
  etiqueta: { fontSize: 13, fontWeight: '700', color: colores.tinta, marginLeft: 4 },
  caja: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colores.fondo,
    borderRadius: radios.pildora,
    borderWidth: 1.5,
    paddingLeft: 6,
    paddingRight: 14,
    height: 54,
    gap: 10,
  },
  circulo: { width: 40, height: 40, borderRadius: 20, backgroundColor: colores.cianClaro, alignItems: 'center', justifyContent: 'center' },
  valor: { flex: 1, fontSize: 15, color: colores.tinta },
  placeholder: { color: '#94A3B8' },
  hoy: { fontSize: 12, fontWeight: '800', color: colores.oscuro, backgroundColor: colores.cianClaro, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  filaError: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 12 },
  error: { color: colores.peligro, fontSize: 12.5, fontWeight: '600', flexShrink: 1 },
  ayuda: { color: colores.gris, fontSize: 12, marginLeft: 12 },
  velo: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'center', padding: espacios.xl },
  tituloModal: { fontSize: 17, fontWeight: '800', color: colores.tinta },
  cabeceraMes: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  flecha: { width: 40, height: 40, borderRadius: 20, backgroundColor: colores.cianSuave, alignItems: 'center', justifyContent: 'center' },
  mes: { fontSize: 16, fontWeight: '800', color: colores.profundo },
  semana: { flexDirection: 'row' },
  diaSemana: { flex: 1, textAlign: 'center', fontSize: 12, fontWeight: '800', color: colores.gris },
  rejilla: { flexDirection: 'row', flexWrap: 'wrap' },
  celda: { width: `${100 / 7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  dia: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  diaHoy: { borderWidth: 1.5, borderColor: colores.primario },
  diaElegido: { backgroundColor: colores.secundario, borderColor: colores.secundario },
  textoDia: { fontSize: 14.5, fontWeight: '600', color: colores.tinta },
  textoInactivo: { color: '#CBD5E1' },
  textoElegido: { color: colores.blanco, fontWeight: '800' },
  acciones: { flexDirection: 'row', gap: espacios.s },
});
