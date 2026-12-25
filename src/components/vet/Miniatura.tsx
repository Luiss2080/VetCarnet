import { Image, View } from 'react-native';

import { imagenEspecie, imagenTratamiento } from '../../ui/imagenes';
import { useTema } from '../../ui/tema';

type Props = { especie?: string; tipo?: string; tamano?: number; fondo?: string; /** Foto propia de la mascota; reemplaza la ilustración. */ foto?: string | null };

/** Ilustración del catálogo (especie o tratamiento) dentro de un círculo cian claro. */
export function Miniatura({ especie, tipo, tamano = 52, fondo, foto }: Props) {
  const { c } = useTema();
  const fuente = tipo ? imagenTratamiento(tipo) : imagenEspecie(especie ?? 'otro');
  return (
    <View className="items-center justify-center overflow-hidden border border-borde-cian dark:border-noche-borde" style={{ width: tamano, height: tamano, borderRadius: tamano / 2, backgroundColor: fondo ?? c.suave }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {foto ? (
        <Image source={{ uri: foto }} style={{ width: tamano, height: tamano }} resizeMode="cover" />
      ) : (
        <Image source={fuente} style={{ width: tamano * 0.84, height: tamano * 0.84 }} resizeMode="contain" />
      )}
    </View>
  );
}
