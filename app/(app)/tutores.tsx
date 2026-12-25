import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Separador, VerMas } from '../../src/components/ui';
import { Restringido } from '../../src/components/vet';
import { listarTutores } from '../../src/db/mascotas';
import { useDatos } from '../../src/hooks/useDatos';
import { useTanda } from '../../src/hooks/useTanda';
import { volver } from '../../src/lib/navegacion';
import { coincide } from '../../src/lib/texto';
import { vacios } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

export default function PantallaTutores() {
  return (
    <Restringido accion="gestionarTutores" titulo="Tutores">
      <Tutores />
    </Restringido>
  );
}

function Tutores() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [busqueda, setBusqueda] = useState('');
  const { datos: lista, error, recargar } = useDatos(() => listarTutores(db), [db]);
  const visibles = (lista ?? []).filter((t) => coincide(busqueda, t.nombre, t.telefono, t.direccion));
  const { visibles: enPantalla, quedan, verMas } = useTanda(visibles, busqueda);

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Tutores"
          subtitulo={lista ? `${lista.length} ${lista.length === 1 ? 'familia' : 'familias'} en la clínica` : 'Cargando…'}
          onAtras={() => volver(router)}
          acciones={<BotonRedondo icono="person-add" etiqueta="Nuevo tutor" onPress={() => router.push('/tutor-form')} />}
        />
      }
    >
      <Aparece>
        <Hoja>
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por nombre, teléfono o dirección" />
        </Hoja>
      </Aparece>
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
      ) : !lista ? (
        <Cargando />
      ) : lista.length === 0 ? (
        <Aviso imagen={vacios.tutores} titulo="Todavía no hay tutores" mensaje="Se crean al cargar la primera mascota, o desde aquí." accion="Agregar tutor" iconoAccion="person-add-outline" onAccion={() => router.push('/tutor-form')} />
      ) : visibles.length === 0 ? (
        <Aviso imagen={vacios.busqueda} titulo="Sin resultados" mensaje="Ningún tutor coincide con la búsqueda." accion="Borrar búsqueda" onAccion={() => setBusqueda('')} />
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={espacios.m}>
            {enPantalla.map((t, i) => (
              <View key={t.id}>
                {i > 0 ? <Separador /> : null}
                <OpcionHoja
                  icono="person"
                  texto={t.nombre}
                  detalle={`${t.telefono || 'Sin teléfono'} · ${t.mascotas} ${t.mascotas === 1 ? 'mascota' : 'mascotas'}`}
                  onPress={() => router.push({ pathname: '/tutor/[id]', params: { id: t.id } })}
                />
              </View>
            ))}
          </Hoja>
          <View style={{ marginTop: espacios.l }}>
            <VerMas quedan={quedan} onPress={verMas} cosa="tutores" />
          </View>
        </Aparece>
      )}
    </Pantalla>
  );
}
