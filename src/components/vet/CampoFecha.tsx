import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { aFecha, fechaLarga, hoyISO, nombreMes } from '../../lib/fechas';
import { colores, espacios } from '../../ui/tokens';
import { BotonContorno, Hoja } from '../ui';
import { Text } from '../ui/Texto';
import { useTema } from '../../ui/tema';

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
  const { c, oscuro } = useTema();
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

  const borde = error ? colores.peligro : c.linea;
  return (
    <View className="gap-[6px]">
      <Text className="text-[13px] font-bold text-tinta dark:text-noche-tinta ml-[4px]">{etiqueta}</Text>
      <Pressable
        onPress={abrir}
        accessibilityRole="button"
        accessibilityLabel={`${etiqueta}: ${valor ? fechaLarga(valor) : 'sin elegir'}`}
        className="flex-row items-center bg-fondo dark:bg-noche-fondo rounded-pildora border-[1.5px] pl-[6px] pr-[14px] h-[54px] gap-[10px]" style={{ borderColor: borde }}
      >
        <View className="w-[40px] h-[40px] rounded-[20px] bg-cian-claro dark:bg-noche-cian items-center justify-center" style={error ? { backgroundColor: oscuro ? '#3B1A1E' : '#FEE2E2' } : null}>
          <Ionicons name={icono} size={18} color={error ? colores.peligro : colores.secundario} />
        </View>
        <Text className={`flex-1 text-[15px] ${!valor ? 'text-gris dark:text-noche-gris' : 'text-tinta dark:text-noche-tinta'}`} numberOfLines={1}>
          {valor ? fechaLarga(valor) : placeholder}
        </Text>
        {valor === hoy ? <Text className="text-[12px] font-extrabold text-oscuro dark:text-noche-marca bg-cian-claro dark:bg-noche-cian px-[8px] py-[2px] rounded-pildora">Hoy</Text> : null}
        <Ionicons name="chevron-down" size={18} color={c.gris} />
      </Pressable>
      {error ? (
        <View className="flex-row items-center gap-[4px] ml-[12px]">
          <Ionicons name="alert-circle" size={14} color={colores.peligro} />
          <Text className="text-peligro dark:text-noche-peligro text-[12.5px] font-semibold shrink" accessibilityLiveRegion="polite">
            {error}
          </Text>
        </View>
      ) : ayuda ? (
        <Text className="text-gris dark:text-noche-gris text-[12px] ml-[12px]">{ayuda}</Text>
      ) : null}

      <Modal visible={abierto} transparent animationType="fade" onRequestClose={() => setAbierto(false)}>
        <Pressable className="flex-1 bg-[rgba(15,23,42,0.55)] justify-center p-[20px]" onPress={() => setAbierto(false)} accessibilityLabel="Cerrar calendario">
          <Pressable onPress={() => undefined} accessible={false}>
            <Hoja relleno={espacios.l} style={{ gap: espacios.m }}>
              <Text className="text-[17px] font-extrabold text-tinta dark:text-noche-tinta">{etiqueta}</Text>
              <View className="flex-row items-center justify-between">
                <Pressable onPress={() => mover(-1)} accessibilityRole="button" accessibilityLabel="Mes anterior" className="w-[40px] h-[40px] rounded-[20px] bg-cian-suave dark:bg-noche-suave items-center justify-center" hitSlop={6}>
                  <Ionicons name="chevron-back" size={20} color={c.marca} />
                </Pressable>
                <Text className="text-[16px] font-extrabold text-profundo dark:text-noche-marca">
                  {nombreMes(mes.m).charAt(0).toUpperCase() + nombreMes(mes.m).slice(1)} {mes.a}
                </Text>
                <Pressable onPress={() => mover(1)} accessibilityRole="button" accessibilityLabel="Mes siguiente" className="w-[40px] h-[40px] rounded-[20px] bg-cian-suave dark:bg-noche-suave items-center justify-center" hitSlop={6}>
                  <Ionicons name="chevron-forward" size={20} color={c.marca} />
                </Pressable>
              </View>
              <View className="flex-row">
                {DIAS.map((d, i) => (
                  <Text key={i} className="flex-1 text-center text-[12px] font-extrabold text-gris dark:text-noche-gris">
                    {d}
                  </Text>
                ))}
              </View>
              <View className="flex-row flex-wrap">
                {celdas.map((d, i) => {
                  if (d === null) return <View key={i} className="aspect-[1] items-center justify-center" style={estilos.celda} />;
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
                      className="aspect-[1] items-center justify-center" style={estilos.celda}
                    >
                      <View className={`w-[38px] h-[38px] rounded-[19px] items-center justify-center ${f === hoy ? 'border-[1.5px] border-primario' : ''} ${elegida ? 'bg-secundario border-secundario' : ''}`}>
                        <Text className={`text-[14.5px] ${inactiva ? 'text-[#CBD5E1]' : 'text-tinta dark:text-noche-tinta'} ${elegida ? 'text-white font-extrabold' : 'font-semibold'}`}>{d}</Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
              <View className="flex-row gap-[8px]">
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
  celda: { width: `${100 / 7}%` },
});
