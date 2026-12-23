import { useRouter } from 'expo-router';
import { Switch, View } from 'react-native';

import { Aparece, Chips, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { volver } from '../../src/lib/navegacion';
import { cambiarPreferencias, TAMANOS_TEXTO, usePreferencias, type TamanoTexto } from '../../src/lib/preferencias';
import { colores, espacios } from '../../src/ui/tokens';
import { Text } from '../../src/components/ui/Texto';

function Interruptor({ valor, onCambiar, etiqueta }: { valor: boolean; onCambiar: (v: boolean) => void; etiqueta: string }) {
  return <Switch value={valor} onValueChange={onCambiar} accessibilityLabel={etiqueta} trackColor={{ true: colores.secundario, false: colores.linea }} thumbColor={colores.blanco} />;
}

export default function Preferencias() {
  const router = useRouter();
  const dialogos = useDialogos();
  const p = usePreferencias();

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Preferencias" subtitulo="Se guardan en este teléfono" onAtras={() => volver(router)} />}>
      <Aparece>
        <Hoja relleno={espacios.m}>
          <View className="px-[4px] pt-[8px] pb-[4px]">
            <TituloSeccion titulo="Avisos" icono="notifications" />
          </View>
          <OpcionHoja
            icono="notifications"
            texto="Avisos dentro de la app"
            detalle="Dosis por vencer, turnos y respuestas en la campana del inicio"
            derecha={<Interruptor etiqueta="Avisos dentro de la app" valor={p.avisosApp} onCambiar={(v) => cambiarPreferencias({ avisosApp: v })} />}
          />
          <Separador />
          <Text className="text-[13px] font-extrabold text-gris mt-[12px] mb-[8px] ml-[4px]">Recordatorios: ventana al abrirlos</Text>
          <Chips<'7' | '14' | '30'>
            etiqueta="Días de los recordatorios"
            valor={String(p.diasRecordatorio) as '7' | '14' | '30'}
            onCambiar={(v) => cambiarPreferencias({ diasRecordatorio: Number(v) as 7 | 14 | 30 })}
            opciones={[
              { valor: '7', texto: '7 días' },
              { valor: '14', texto: '14 días' },
              { valor: '30', texto: '30 días' },
            ]}
          />
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <Hoja relleno={espacios.m}>
          <View className="px-[4px] pt-[8px] pb-[4px]">
            <TituloSeccion titulo="Pantalla" icono="phone-portrait" />
          </View>
          <Text className="text-[13px] font-extrabold text-gris mt-[4px] mb-[8px] ml-[4px]">Tamaño del texto (toda la app)</Text>
          <Chips<TamanoTexto>
            etiqueta="Tamaño del texto"
            valor={p.texto}
            onCambiar={(v) => cambiarPreferencias({ texto: v })}
            opciones={TAMANOS_TEXTO.map((t) => ({ valor: t.valor, texto: t.texto, icono: 'text' as const }))}
          />
          <Text className="text-[14px] text-tinta mt-[10px] mb-[4px] ml-[4px] leading-[20px]">Así se ve el texto de las fichas y las listas.</Text>
          <Separador />
          <OpcionHoja
            icono="pause-circle"
            texto="Reducir animaciones"
            detalle="Sin entradas, resortes ni brillos; los cambios se ven al instante"
            derecha={<Interruptor etiqueta="Reducir animaciones" valor={p.reducirAnimaciones} onCambiar={(v) => cambiarPreferencias({ reducirAnimaciones: v })} />}
          />
          <Separador />
          <OpcionHoja
            icono="sparkles"
            texto="Ver la bienvenida otra vez"
            detalle="Los tres pasos del primer ingreso"
            onPress={async () => {
              await cambiarPreferencias({ bienvenidaVista: false });
              router.push('/bienvenida');
            }}
          />
          <Separador />
          <OpcionHoja
            icono="refresh"
            texto="Volver a los valores de fábrica"
            detalle="Solo las preferencias; tus datos no se tocan"
            variante="oscuro"
            onPress={async () => {
              const previas = { ...p };
              await cambiarPreferencias({ avisosApp: true, reducirAnimaciones: false, diasRecordatorio: 7, texto: 'normal' });
              dialogos.toast('Preferencias restablecidas', { accion: 'Deshacer', onAccion: () => cambiarPreferencias(previas) });
            }}
          />
        </Hoja>
      </Aparece>
      <Text className="text-center text-[12px] text-gris">El tema oscuro y otros idiomas no están disponibles en esta versión.</Text>
    </Pantalla>
  );
}
