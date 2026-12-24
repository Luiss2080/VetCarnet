import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Linking, Pressable, View } from 'react-native';

import { Chip, Hoja } from '../ui';
import { Text } from '../ui/Texto';
import { ChipEstado, Miniatura } from '../vet';
import type { obtenerMascota } from '../../db/mascotas';
import type { Dosis } from '../../db/tipos';
import type { estadoCarnet } from '../../lib/carnet';
import { textoSexo } from '../../lib/catalogo';
import { edad, fechaCorta } from '../../lib/fechas';
import { formatearPeso } from '../../lib/format';
import { colores, espacios } from '../../ui/tokens';
import { useTema } from '../../ui/tema';

export type MascotaDetalle = NonNullable<Awaited<ReturnType<typeof obtenerMascota>>>;

type Props = {
  m: MascotaDetalle;
  estado: ReturnType<typeof estadoCarnet>;
  proxima: Dosis | undefined;
  hoy: string;
  gestiona: boolean;
  personal: boolean;
  onFoto: () => void;
  onWhatsapp: () => void;
};

/** Cabecera de la ficha: foto, estado del carnet, datos y contacto del tutor. */
export function FichaMascota({ m, estado, proxima, hoy, gestiona, personal, onFoto, onWhatsapp }: Props) {
  const { c } = useTema();
  const router = useRouter();
  return (
    <Hoja acento relleno={espacios.xl} style={{ gap: espacios.l }}>
      <View className="flex-row items-center gap-[16px]">
        <Pressable onPress={gestiona ? onFoto : undefined} disabled={!gestiona} accessibilityRole="button" accessibilityLabel={gestiona ? `Cambiar foto de ${m.nombre}` : m.nombre}>
          <Miniatura especie={m.especie} foto={m.foto} tamano={92} />
          {gestiona ? (
            <View className="absolute right-0 bottom-0 w-[30px] h-[30px] rounded-[15px] bg-acento items-center justify-center border-[2px] border-white">
              <Ionicons name="camera" size={15} color={colores.blanco} />
            </View>
          ) : null}
        </Pressable>
        <View style={{ flex: 1, gap: 6 }}>
          <Text className="text-[26px] font-black text-tinta dark:text-noche-tinta" numberOfLines={1}>
            {m.nombre}
          </Text>
          <View className="flex-row flex-wrap gap-[6px]">
            <ChipEstado estado={estado} texto={estado === 'sin-dosis' ? 'Carnet sin dosis' : undefined} />
            <Chip tono="neutro" icono={m.sexo === 'hembra' ? 'female' : m.sexo === 'macho' ? 'male' : 'help'} texto={textoSexo(m.sexo)} />
          </View>
          {proxima ? (
            <Text className="text-[13.5px] text-gris dark:text-noche-gris">
              Próxima: <Text className="font-extrabold text-tinta dark:text-noche-tinta">{proxima.nombre}</Text> el {fechaCorta(proxima.proxima)}
            </Text>
          ) : null}
        </View>
      </View>
      <View className="flex-row flex-wrap bg-fondo dark:bg-noche-fondo rounded-boton py-[8px]">
        {(
          [
            ['Edad', edad(m.nacimiento, hoy)],
            ['Peso', formatearPeso(m.peso)],
            ['Color', m.color || 'Sin dato'],
            ['Nació', m.nacimiento ? fechaCorta(m.nacimiento) : 'Sin dato'],
          ] as const
        ).map(([e, v]) => (
          <View key={e} className="w-[50%] py-[8px] px-[16px]">
            <Text className="text-[12px] text-gris dark:text-noche-gris font-bold uppercase tracking-[0.4px]">{e}</Text>
            <Text className="text-[15.5px] font-extrabold text-tinta dark:text-noche-tinta mt-[2px]" numberOfLines={1}>
              {v}
            </Text>
          </View>
        ))}
      </View>
      {personal ? (
        <View className="flex-row items-center gap-[8px] border-t pt-[16px]" style={{ borderTopColor: c.linea }}>
          <Pressable
            style={{ flex: 1 }}
            accessibilityRole="button"
            accessibilityLabel={`Ver ficha de ${m.tutor}`}
            onPress={() => router.push({ pathname: '/tutor/[id]', params: { id: m.dueno_id } })}
          >
            <Text className="text-[12px] text-gris dark:text-noche-gris font-bold uppercase tracking-[0.4px]">Tutor/a</Text>
            <Text className="text-[15.5px] font-extrabold text-tinta dark:text-noche-tinta mt-[2px]">{m.tutor}</Text>
            <Text className="text-[13.5px] text-gris dark:text-noche-gris">{m.telefono || 'Sin teléfono'}</Text>
          </Pressable>
          {m.telefono ? (
            <>
              <Pressable onPress={() => Linking.openURL(`tel:${m.telefono}`)} accessibilityRole="button" accessibilityLabel={`Llamar a ${m.tutor}`} className="w-[46px] h-[46px] rounded-[23px] bg-cian-claro dark:bg-noche-cian items-center justify-center">
                <Ionicons name="call" size={20} color={c.marca} />
              </Pressable>
              <Pressable onPress={onWhatsapp} accessibilityRole="button" accessibilityLabel={`Escribir a ${m.tutor} por WhatsApp`} className="w-[46px] h-[46px] rounded-[23px] bg-cian-claro dark:bg-noche-cian items-center justify-center bg-[#D1FAE5] dark:bg-noche-exito">
                <Ionicons name="logo-whatsapp" size={21} color={colores.exitoOscuro} />
              </Pressable>
            </>
          ) : null}
        </View>
      ) : null}
    </Hoja>
  );
}
