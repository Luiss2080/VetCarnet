import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Aviso, Chips, Hoja, OpcionHoja, Separador } from '../ui';
import { Text } from '../ui/Texto';
import { ChipReserva, FilaDosis } from '../vet';
import type { dosisDeMascota } from '../../db/dosis';
import type { reservasDeMascota } from '../../db/reservas';
import type { visitasDeMascota } from '../../db/visitas';
import { textoFranja } from '../../lib/catalogo';
import { fechaCorta } from '../../lib/fechas';
import { formatearMonto } from '../../lib/format';
import { vacios } from '../../ui/imagenes';
import { espacios } from '../../ui/tokens';
import { useTema } from '../../ui/tema';

export type Pestana = 'vacunas' | 'parasitos' | 'visitas' | 'turnos';

type Props = {
  mascotaId: number;
  pestana: Pestana;
  onCambiar: (p: Pestana) => void;
  vacunas: Awaited<ReturnType<typeof dosisDeMascota>>;
  parasitos: Awaited<ReturnType<typeof dosisDeMascota>>;
  visitas: Awaited<ReturnType<typeof visitasDeMascota>>;
  total: number;
  turnos: Awaited<ReturnType<typeof reservasDeMascota>>;
  aplica: boolean;
};

/** Carnet por secciones: vacunas, desparasitación, visitas y turnos. */
export function PestanasCarnet({ mascotaId, pestana, onCambiar, vacunas, parasitos, visitas, total, turnos, aplica }: Props) {
  const { c } = useTema();
  const router = useRouter();
  const lista = pestana === 'vacunas' ? vacunas : parasitos;
  return (
    <Hoja style={{ gap: espacios.m }}>
      <Chips<Pestana>
        etiqueta="Sección del carnet"
        valor={pestana}
        onCambiar={onCambiar}
        opciones={[
          { valor: 'vacunas', texto: `Vacunas · ${vacunas.length}`, icono: 'shield-checkmark' },
          { valor: 'parasitos', texto: `Desparasitación · ${parasitos.length}`, icono: 'medkit' },
          { valor: 'visitas', texto: `Visitas · ${visitas.length}`, icono: 'clipboard' },
          { valor: 'turnos', texto: `Turnos · ${turnos.length}`, icono: 'calendar' },
        ]}
      />
      {pestana === 'visitas' ? (
        visitas.length === 0 ? (
          <Aviso plano imagen={vacios.visitas} mensaje="Sin visitas registradas." accion={aplica ? 'Registrar visita' : undefined} onAccion={() => router.push({ pathname: '/visita-form', params: { mascota: mascotaId } })} />
        ) : (
          <>
            {visitas.map((v, i) => (
              <View key={v.id}>
                {i > 0 ? <Separador /> : null}
                <OpcionHoja
                  icono="clipboard"
                  variante="oscuro"
                  texto={v.motivo}
                  detalle={[fechaCorta(v.fecha), v.diagnostico, v.tratamiento].filter(Boolean).join(' · ')}
                  onPress={aplica ? () => router.push({ pathname: '/visita-form', params: { mascota: mascotaId, id: v.id } }) : undefined}
                  derecha={<Text className="text-[14px] font-extrabold text-tinta dark:text-noche-tinta">{formatearMonto(v.costo)}</Text>}
                />
              </View>
            ))}
            <View className="flex-row justify-between items-center border-t pt-[12px]" style={{ borderTopColor: c.linea }}>
              <Text className="text-[13.5px] text-gris dark:text-noche-gris">Total en consultas</Text>
              <Text className="text-[17px] font-black text-tinta dark:text-noche-tinta">{formatearMonto(total)}</Text>
            </View>
          </>
        )
      ) : pestana === 'turnos' ? (
        turnos.length === 0 ? (
          <Aviso plano imagen={vacios.reservas} mensaje="Sin turnos pedidos." accion="Pedir turno" onAccion={() => router.push({ pathname: '/reserva-nueva', params: { mascota: mascotaId } })} />
        ) : (
          turnos.map((t, i) => (
            <View key={t.id}>
              {i > 0 ? <Separador /> : null}
              <OpcionHoja
                icono="calendar"
                texto={fechaCorta(t.estado === 'propuesta' && t.fecha_propuesta ? t.fecha_propuesta : t.fecha)}
                detalle={`${textoFranja(t.franja)}${t.motivo ? ` · ${t.motivo}` : ''}`}
                onPress={() => router.push({ pathname: '/reserva/[id]', params: { id: t.id } })}
                derecha={<ChipReserva estado={t.estado} />}
              />
            </View>
          ))
        )
      ) : lista.length === 0 ? (
        <Aviso
          plano
          imagen={vacios.carnet}
          mensaje={pestana === 'vacunas' ? 'Todavía no tiene vacunas en el carnet.' : 'Todavía no tiene desparasitaciones.'}
          accion={aplica ? 'Aplicar la primera' : undefined}
          onAccion={() => router.push({ pathname: '/aplicar-dosis', params: { mascota: mascotaId, tipo: pestana === 'vacunas' ? 'vacuna' : 'interna' } })}
        />
      ) : (
        lista.map((d, i) => (
          <View key={d.id}>
            {i > 0 ? <Separador /> : null}
            <FilaDosis d={d} onPress={() => router.push({ pathname: '/dosis/[id]', params: { id: d.id } })} />
          </View>
        ))
      )}
    </Hoja>
  );
}
