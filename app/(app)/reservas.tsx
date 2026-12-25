import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { Aparece, Aviso, BotonRedondo, Cargando, Chips, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Separador, VerMas } from '../../src/components/ui';
import { ChipReserva } from '../../src/components/vet';
import { cerrarTurnosPasados, listarReservas } from '../../src/db/reservas';
import { useDatos } from '../../src/hooks/useDatos';
import { useTanda } from '../../src/hooks/useTanda';
import { textoFranja } from '../../src/lib/catalogo';
import { fechaCorta, fechaDiaMes } from '../../src/lib/fechas';
import { volver } from '../../src/lib/navegacion';
import { fechaVigente } from '../../src/lib/reservas';
import { filtroTutor, useSesion } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

type Filtro = 'responder' | 'proximos' | 'cerrados';

export default function Reservas() {
  const db = useSQLiteContext();
  const router = useRouter();
  const sesion = useSesion();
  const tutor = sesion?.rol === 'tutor';
  const filtro = filtroTutor(sesion);
  const [ver, setVer] = useState<Filtro>('responder');
  const { datos: lista, error, recargar } = useDatos(async () => {
    if (!tutor) await cerrarTurnosPasados(db);
    return listarReservas(db, filtro);
  }, [db, filtro, tutor]);

  const porResponder = (lista ?? []).filter((r) => (tutor ? r.estado === 'propuesta' || r.estado === 'pendiente' : r.estado === 'pendiente' || r.estado === 'propuesta'));
  const proximos = (lista ?? []).filter((r) => r.estado === 'confirmada').sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
  const cerrados = (lista ?? []).filter((r) => r.estado === 'rechazada' || r.estado === 'cancelada' || r.estado === 'atendida');
  const visibles = ver === 'responder' ? porResponder : ver === 'proximos' ? proximos : cerrados;
  const { visibles: enPantalla, quedan, verMas } = useTanda(visibles, ver);

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo={tutor ? 'Mis turnos' : 'Bandeja de turnos'}
          subtitulo={lista ? `${porResponder.length} ${tutor ? 'en curso' : 'por responder'}` : 'Cargando…'}
          onAtras={() => volver(router)}
          acciones={<BotonRedondo icono="add" etiqueta="Pedir turno" onPress={() => router.push('/reserva-nueva')} />}
        />
      }
    >
      <Aparece>
        <Hoja>
          <Chips<Filtro>
            etiqueta="Turnos"
            valor={ver}
            onCambiar={setVer}
            opciones={[
              { valor: 'responder', texto: `${tutor ? 'En curso' : 'Por responder'} · ${porResponder.length}`, icono: 'mail-unread' },
              { valor: 'proximos', texto: `Confirmados · ${proximos.length}`, icono: 'checkmark-circle' },
              { valor: 'cerrados', texto: `Cerrados · ${cerrados.length}`, icono: 'archive' },
            ]}
          />
        </Hoja>
      </Aparece>
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
      ) : !lista ? (
        <Cargando />
      ) : visibles.length === 0 ? (
        <Aparece indice={1}>
          <Aviso
            imagen={vacios.reservas}
            titulo={ver === 'responder' ? 'Bandeja al día' : ver === 'proximos' ? 'Sin turnos confirmados' : 'Nada por aquí'}
            mensaje={tutor ? 'Pide un turno para vacunar a tu mascota; la clínica lo confirma o te propone otra fecha.' : 'Los pedidos de los tutores y los que cargue recepción aparecen aquí.'}
            accion="Pedir turno"
            iconoAccion="add-circle-outline"
            onAccion={() => router.push('/reserva-nueva')}
          />
        </Aparece>
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={espacios.m}>
            {enPantalla.map((r, i) => (
              <View key={r.id}>
                {i > 0 ? <Separador /> : null}
                <OpcionHoja
                  icono="calendar"
                  variante={r.estado === 'pendiente' ? 'acento' : 'marca'}
                  texto={`${fechaDiaMes(fechaVigente(r))} · ${r.mascota}`}
                  detalle={`${tutor ? '' : `${r.tutor} · `}${textoFranja(r.franja)}${r.motivo ? ` · ${r.motivo}` : ''}${r.estado === 'propuesta' ? ` · pedido para el ${fechaCorta(r.fecha)}` : ''}`}
                  onPress={() => router.push({ pathname: '/reserva/[id]', params: { id: r.id } })}
                  derecha={<ChipReserva estado={r.estado} />}
                />
              </View>
            ))}
          </Hoja>
          <View style={{ marginTop: espacios.l }}>
            <VerMas quedan={quedan} onPress={verMas} cosa="turnos" />
          </View>
        </Aparece>
      )}
    </Pantalla>
  );
}
