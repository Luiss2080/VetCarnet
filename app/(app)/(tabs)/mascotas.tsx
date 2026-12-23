import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, EncabezadoApp, Hoja, Pantalla, Pulsa, Separador, TituloSeccion } from '../../../src/components/ui';
import { FilaMascota } from '../../../src/components/vet';
import { listarMascotas } from '../../../src/db/mascotas';
import { useDatos } from '../../../src/hooks/useDatos';
import { estadoDosis } from '../../../src/lib/carnet';
import { claveEspecie, ESPECIES, type Especie } from '../../../src/lib/catalogo';
import { hoyISO } from '../../../src/lib/fechas';
import { filtroTutor, usePermiso, useSesion } from '../../../src/lib/sesion';
import { coincide } from '../../../src/lib/texto';
import { especies as imagenes, vacios } from '../../../src/ui/imagenes';
import { colores, espacios, radios } from '../../../src/ui/tokens';

type Estado = 'todas' | 'vencidas' | 'pronto';

export default function Mascotas() {
  const db = useSQLiteContext();
  const router = useRouter();
  const sesion = useSesion();
  const gestiona = usePermiso('gestionarMascotas');
  const filtro = filtroTutor(sesion);
  const [busqueda, setBusqueda] = useState('');
  const [especie, setEspecie] = useState<Especie | null>(null);
  const [estado, setEstado] = useState<Estado>('todas');
  const { datos: lista, error, recargar } = useDatos(() => listarMascotas(db, filtro), [db, filtro]);

  const hoy = hoyISO();
  const conEstado = useMemo(
    () => (lista ?? []).map((m) => ({ m, e: m.proxima ? estadoDosis({ proxima: m.proxima, cumplida: 0 }, hoy) : null })),
    [lista, hoy],
  );
  const presentes = ESPECIES.filter((e) => conEstado.some(({ m }) => claveEspecie(m.especie) === e.valor));
  const visibles = conEstado.filter(
    ({ m, e }) =>
      (!especie || claveEspecie(m.especie) === especie) &&
      (estado === 'todas' || (estado === 'vencidas' ? e === 'vencida' : e === 'hoy' || e === 'pronto')) &&
      coincide(busqueda, m.nombre, m.raza, m.tutor, m.telefono),
  );
  const vencidas = conEstado.filter(({ e }) => e === 'vencida').length;
  const pronto = conEstado.filter(({ e }) => e === 'hoy' || e === 'pronto').length;

  return (
    <Pantalla
      conBarraInferior
      encabezado={
        <EncabezadoApp
          titulo={sesion?.rol === 'tutor' ? 'Mis mascotas' : 'Mascotas'}
          subtitulo={lista ? `${lista.length} ${lista.length === 1 ? 'paciente' : 'pacientes'} con carnet` : 'Cargando…'}
          acciones={
            gestiona ? (
              <>
                <BotonRedondo icono="people-outline" etiqueta="Tutores" onPress={() => router.push('/tutores')} />
                <BotonRedondo icono="add" etiqueta="Nueva mascota" onPress={() => router.push('/mascota-form')} />
              </>
            ) : null
          }
        />
      }
    >
      <Aparece>
        <Hoja style={{ gap: espacios.m }}>
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder={sesion?.rol === 'tutor' ? 'Buscar por nombre o raza' : 'Buscar por mascota, tutor o teléfono'} />
          <View style={estilos.filtros} accessibilityRole="radiogroup" accessibilityLabel="Estado del carnet">
            {(
              [
                ['todas', `Todas · ${lista?.length ?? 0}`],
                ['vencidas', `Vencidas · ${vencidas}`],
                ['pronto', `Por vencer · ${pronto}`],
              ] as const
            ).map(([v, t]) => (
              <Pulsa
                key={v}
                accessibilityRole="radio"
                accessibilityState={{ selected: estado === v }}
                onPress={() => setEstado(v)}
                style={[estilos.filtro, estado === v && (v === 'vencidas' ? estilos.filtroPeligro : estilos.filtroActivo)]}
              >
                <Text style={[estilos.textoFiltro, estado === v && estilos.textoActivo]}>{t}</Text>
              </Pulsa>
            ))}
          </View>
          {presentes.length > 1 ? (
            <View style={estilos.especies} accessibilityRole="radiogroup" accessibilityLabel="Especie">
              {presentes.map((e) => {
                const activa = especie === e.valor;
                return (
                  <Pulsa
                    key={e.valor}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: activa }}
                    accessibilityLabel={e.plural}
                    onPress={() => setEspecie(activa ? null : e.valor)}
                    style={[estilos.especie, activa && estilos.especieActiva]}
                  >
                    <View style={estilos.interiorEspecie}>
                      <Image source={imagenes[e.valor]} style={estilos.imagenEspecie} resizeMode="contain" />
                      <Text style={[estilos.textoEspecie, activa && { color: colores.oscuro }]}>{e.plural}</Text>
                    </View>
                  </Pulsa>
                );
              })}
            </View>
          ) : null}
        </Hoja>
      </Aparece>

      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !lista ? (
        <Cargando />
      ) : lista.length === 0 ? (
        <Aparece indice={1}>
          <Aviso
            imagen={vacios.mascotas}
            titulo="Todavía no hay mascotas"
            mensaje={gestiona ? 'Carga la ficha del primer paciente con su tutor; después ya puedes aplicarle vacunas.' : 'Cuando la clínica cargue la ficha de tu mascota, la vas a ver aquí.'}
            accion={gestiona ? 'Agregar mascota' : undefined}
            iconoAccion="add-circle-outline"
            onAccion={() => router.push('/mascota-form')}
          />
        </Aparece>
      ) : visibles.length === 0 ? (
        <Aparece indice={1}>
          <Aviso
            imagen={vacios.busqueda}
            titulo="Sin resultados"
            mensaje="Ninguna mascota coincide con la búsqueda o el filtro."
            accion="Quitar filtros"
            iconoAccion="close-circle-outline"
            onAccion={() => {
              setBusqueda('');
              setEspecie(null);
              setEstado('todas');
            }}
          />
        </Aparece>
      ) : (
        <>
          <Aparece indice={1}>
            <TituloSeccion titulo={`${visibles.length} ${visibles.length === 1 ? 'mascota' : 'mascotas'}`} subtitulo="Ordenadas por nombre" />
          </Aparece>
          <Aparece indice={2}>
            <Hoja relleno={espacios.m}>
              {visibles.map(({ m }, i) => (
                <View key={m.id}>
                  {i > 0 ? <Separador /> : null}
                  <FilaMascota m={m} conTutor={sesion?.rol !== 'tutor'} onPress={() => router.push({ pathname: '/mascota/[id]', params: { id: m.id } })} />
                </View>
              ))}
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: espacios.s },
  filtro: { minHeight: 36, paddingHorizontal: 12, borderRadius: radios.pildora, borderWidth: 1.5, borderColor: colores.linea, justifyContent: 'center', backgroundColor: colores.blanco },
  filtroActivo: { backgroundColor: colores.secundario, borderColor: colores.secundario },
  filtroPeligro: { backgroundColor: colores.peligro, borderColor: colores.peligro },
  textoFiltro: { fontSize: 13, fontWeight: '700', color: colores.tinta },
  textoActivo: { color: colores.blanco },
  especies: { flexDirection: 'row', flexWrap: 'wrap', gap: espacios.s },
  especie: { borderRadius: radios.pildora, borderWidth: 1.5, borderColor: colores.linea, paddingVertical: 4, paddingLeft: 4, paddingRight: 12, backgroundColor: colores.blanco },
  especieActiva: { borderColor: colores.secundario, backgroundColor: colores.cianSuave },
  interiorEspecie: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  imagenEspecie: { width: 30, height: 30 },
  textoEspecie: { fontSize: 13, fontWeight: '700', color: colores.tinta },
});
