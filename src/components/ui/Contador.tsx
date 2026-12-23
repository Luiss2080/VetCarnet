import { useEffect, useRef, useState } from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';

import { useReducirMovimiento } from './movimiento';

type Props = {
  valor: number;
  style?: StyleProp<TextStyle>;
  /** Da formato al número (por ejemplo, monto o porcentaje). */
  formato?: (n: number) => string;
  duracion?: number;
  accessibilityLabel?: string;
};

/** Número que sube desde el valor anterior hasta el nuevo con una curva suave. Respeta «reducir movimiento». */
export function Contador({ valor, style, formato = (n) => String(Math.round(n)), duracion = 700, accessibilityLabel }: Props) {
  const reducir = useReducirMovimiento();
  const [mostrado, setMostrado] = useState(reducir ? valor : 0);
  const desde = useRef(0);

  useEffect(() => {
    if (reducir) {
      setMostrado(valor);
      desde.current = valor;
      return;
    }
    const inicio = Date.now();
    const origen = desde.current;
    let marco = 0;
    const paso = () => {
      const t = Math.min(1, (Date.now() - inicio) / duracion);
      const curva = 1 - Math.pow(1 - t, 3);
      setMostrado(origen + (valor - origen) * curva);
      if (t < 1) marco = requestAnimationFrame(paso);
      else desde.current = valor;
    };
    marco = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(marco);
  }, [valor, reducir, duracion]);

  return (
    <Text style={style} accessibilityLabel={accessibilityLabel ?? formato(valor)}>
      {formato(mostrado)}
    </Text>
  );
}
