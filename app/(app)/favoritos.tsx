import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { AccionesFila, Aparece, Aviso, Deslizable, EncabezadoApp, EsqueletoLista, Hoja, Pantalla, Rejilla, useDialogos } from '../../src/components/ui';
import { FilaMascota } from '../../src/components/vet';
import { alternarFavorito, idsFavoritos } from '../../src/db/favoritos';
import { listarMascotas } from '../../src/db/mascotas';
import { useDatos } from '../../src/hooks/useDatos';
import { volver } from '../../src/lib/navegacion';
import { filtroTutor, useSesion } from '../../src/lib/sesion';
import { vacios } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';

export default function Favoritos() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const filtro = filtroTutor(sesion);
  const cuenta = sesion?.cuentaId ?? 0;
  const { datos, error, recargar } = useDatos(async () => {
    const [lista, ids] = await Promise.all([listarMascotas(db, filtro), idsFavoritos(db, cuenta)]);
    return lista.filter((m) => ids.has(m.id));
  }, [db, filtro, cuenta]);

  async function quitar(id: number, nombre: string) {
    await alternarFavorito(db, cuenta, id);
    recargar();
    dialogos.toast(`${nombre} salió de favoritas`, {
      accion: 'Deshacer',
      onAccion: async () => {
        await alternarFavorito(db, cuenta, id);
        recargar();
      },
    });
  }

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Favoritas"
          subtitulo={datos ? `${datos.length} ${datos.length === 1 ? 'mascota marcada' : 'mascotas marcadas'} con estrella` : 'Cargando…'}
          onAtras={() => volver(router)}
        />
      }
    >
      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <EsqueletoLista />
      ) : datos.length === 0 ? (
        <Aparece>
          <Aviso
            imagen={vacios.favoritos}
            titulo="Sin favoritas"
            mensaje="Toca la estrella en la ficha de una mascota para tenerla siempre a mano aquí y en el inicio."
            accion="Ver mascotas"
            iconoAccion="paw-outline"
            onAccion={() => router.push('/mascotas')}
          />
        </Aparece>
      ) : (
        <Rejilla maximo={2} separacion={espacios.m}>
          {datos.map((m, i) => (
            <Aparece key={m.id} indice={i}>
              <Hoja relleno={espacios.s}>
                <Deslizable derecha={{ icono: 'star-outline', texto: 'Quitar', color: colores.acento, onPress: () => quitar(m.id, m.nombre) }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: espacios.s }}>
                    <View style={{ flex: 1 }}>
                      <FilaMascota m={m} conTutor={sesion?.rol !== 'tutor'} onPress={() => router.push({ pathname: '/mascota/[id]', params: { id: m.id } })} />
                    </View>
                    <AccionesFila acciones={[{ icono: 'star', texto: `Quitar a ${m.nombre} de favoritas`, color: colores.acento, onPress: () => quitar(m.id, m.nombre) }]} />
                  </View>
                </Deslizable>
              </Hoja>
            </Aparece>
          ))}
        </Rejilla>
      )}
    </Pantalla>
  );
}
