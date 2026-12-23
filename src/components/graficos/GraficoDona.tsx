import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import { colores } from '../../ui/tokens';
import { Punto } from './GraficoBarras';
import { useProgreso } from './progreso';

export type Porcion = { clave: string; etiqueta: string; valor: number; color: string };

type Props = { datos: Porcion[]; tamano?: number; grosor?: number; centro: string; subtitulo?: string; descripcion: string };

/** Dona que se dibuja girando al aparecer, con total en el centro y leyenda al lado. */
export function GraficoDona({ datos, tamano = 150, grosor = 20, centro, subtitulo, descripcion }: Props) {
  const p = useProgreso(1000, datos.map((d) => d.valor).join(','));
  const r = (tamano - grosor) / 2;
  const c = 2 * Math.PI * r;
  const total = datos.reduce((s, d) => s + d.valor, 0) || 1;
  let acumulado = 0;
  return (
    <View style={estilos.fila} accessible accessibilityRole="image" accessibilityLabel={`${descripcion}: ${datos.map((d) => `${d.etiqueta} ${d.valor}`).join(', ')}`}>
      <View style={{ width: tamano, height: tamano }}>
        <Svg width={tamano} height={tamano}>
          <G rotation={-90} origin={`${tamano / 2}, ${tamano / 2}`}>
            <Circle cx={tamano / 2} cy={tamano / 2} r={r} stroke={colores.fondo} strokeWidth={grosor} fill="none" />
            {datos.map((d) => {
              const largo = (d.valor / total) * c * p;
              const desplazamiento = -acumulado * p;
              acumulado += (d.valor / total) * c;
              return (
                <Circle
                  key={d.clave}
                  cx={tamano / 2}
                  cy={tamano / 2}
                  r={r}
                  stroke={d.color}
                  strokeWidth={grosor}
                  fill="none"
                  strokeDasharray={`${Math.max(largo - 2, 0)} ${c}`}
                  strokeDashoffset={desplazamiento}
                  strokeLinecap="butt"
                />
              );
            })}
          </G>
        </Svg>
        <View style={[StyleSheet.absoluteFill, estilos.centro]}>
          <Text style={estilos.numero}>{centro}</Text>
          {subtitulo ? <Text style={estilos.sub}>{subtitulo}</Text> : null}
        </View>
      </View>
      <View style={estilos.leyenda}>
        {datos.map((d) => (
          <View key={d.clave} style={estilos.item}>
            <Punto color={d.color} texto={d.etiqueta} />
            <Text style={estilos.valor}>{d.valor}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', gap: 18, flexWrap: 'wrap', justifyContent: 'center' },
  centro: { alignItems: 'center', justifyContent: 'center' },
  numero: { fontSize: 26, fontWeight: '900', color: colores.tinta },
  sub: { fontSize: 11.5, color: colores.gris, fontWeight: '700' },
  leyenda: { flex: 1, minWidth: 140, gap: 8 },
  item: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  valor: { fontSize: 14, fontWeight: '800', color: colores.tinta },
});
