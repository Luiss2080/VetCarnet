import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Aparece, Aviso, BotonContorno, BotonDegradado, BotonRedondo, Campo, Cargando, Chips, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { Restringido, SelectorImagen } from '../../src/components/vet';
import { borrarEsquema, ERROR_ESQUEMA_REPETIDO, guardarEsquema, listarEsquemas, type EsquemaFila } from '../../src/db/esquemas';
import { useDatos } from '../../src/hooks/useDatos';
import { ESPECIES, textoEspecie, textoTipo, TIPOS, type Especie, type TipoTratamiento } from '../../src/lib/catalogo';
import { volver } from '../../src/lib/navegacion';
import { leerNumero, validarEsquema, type Errores, type FormEsquema } from '../../src/lib/validacion';
import { especies as imagenes, tratamientos, vacios } from '../../src/ui/imagenes';
import { colores, espacios, radios } from '../../src/ui/tokens';

const RAPIDOS = [21, 30, 90, 180, 365];

export default function PantallaEsquemas() {
  return (
    <Restringido accion="editarEsquemas" titulo="Esquemas de dosis">
      <Esquemas />
    </Restringido>
  );
}

function Esquemas() {
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const [especie, setEspecie] = useState<Especie>('perro');
  const [editor, setEditor] = useState<(FormEsquema & { id?: number }) | null>(null);
  const [errores, setErrores] = useState<Errores<FormEsquema>>({});
  const [guardando, setGuardando] = useState(false);
  const { datos: lista, error, recargar } = useDatos(() => listarEsquemas(db), [db]);
  const visibles = (lista ?? []).filter((e) => e.especie === especie);

  function abrir(e?: EsquemaFila) {
    setErrores({});
    setEditor(e ? { id: e.id, especie: e.especie, vacuna: e.vacuna, tipo: e.tipo, intervalo: String(e.intervalo_dias) } : { especie, vacuna: '', tipo: 'vacuna', intervalo: '365' });
  }

  async function guardar() {
    if (!editor) return;
    const e = validarEsquema(editor);
    setErrores(e);
    if (Object.keys(e).length) return;
    setGuardando(true);
    try {
      await guardarEsquema(db, { id: editor.id, especie: editor.especie, vacuna: editor.vacuna, tipo: editor.tipo, intervalo_dias: leerNumero(editor.intervalo)! });
      setEspecie(editor.especie as Especie);
      setEditor(null);
      await recargar();
      dialogos.avisar({ titulo: 'Guardado correctamente.', mensaje: 'Las próximas aplicaciones van a sugerir la fecha con este intervalo. El veterinario puede cambiar la fecha sugerida.', tipo: 'exito' });
    } catch (err) {
      if (err instanceof Error && err.message === ERROR_ESQUEMA_REPETIDO) setErrores({ vacuna: ERROR_ESQUEMA_REPETIDO });
      else dialogos.avisar({ titulo: 'No se pudo guardar.', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  async function borrar() {
    if (!editor?.id) return;
    const ok = await dialogos.confirmar({ titulo: `¿Borrar «${editor.vacuna}»?`, mensaje: 'Las dosis ya aplicadas no cambian; solo deja de sugerirse la fecha.', tipo: 'aviso', peligro: true, textoAceptar: 'Borrar' });
    if (!ok) return;
    await borrarEsquema(db, editor.id);
    setEditor(null);
    recargar();
  }

  // Al corregir un campo, su error se borra.
  const set = (k: keyof FormEsquema) => (v: string) => {
    setErrores((e) => ({ ...e, [k]: undefined }));
    setEditor((p) => (p ? { ...p, [k]: v } : p));
  };

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Esquemas de dosis"
          subtitulo="Intervalos para calcular la próxima dosis"
          onAtras={() => volver(router)}
          acciones={<BotonRedondo icono="add" etiqueta="Nuevo esquema" onPress={() => abrir()} />}
        />
      }
    >
      {editor ? (
        <Aparece>
          <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
            <TituloSeccion titulo={editor.id ? 'Editar esquema' : 'Nuevo esquema'} />
            <SelectorImagen<Especie>
              etiqueta="Especie"
              valor={editor.especie as Especie}
              onCambiar={set('especie')}
              error={errores.especie}
              tamano={70}
              opciones={ESPECIES.map((e) => ({ valor: e.valor, texto: e.texto, imagen: imagenes[e.valor] }))}
            />
            <SelectorImagen<TipoTratamiento>
              etiqueta="Tipo"
              valor={editor.tipo as TipoTratamiento}
              onCambiar={set('tipo')}
              error={errores.tipo}
              tamano={70}
              opciones={TIPOS.map((t) => ({ valor: t.valor, texto: t.corto, imagen: tratamientos[t.valor] }))}
            />
            <Campo etiqueta="Vacuna o producto" icono="flask-outline" placeholder="Antirrábica" value={editor.vacuna} onChangeText={set('vacuna')} error={errores.vacuna} autoCapitalize="sentences" />
            <Campo etiqueta="Repetir cada (días)" icono="repeat-outline" placeholder="365" value={editor.intervalo} onChangeText={set('intervalo')} error={errores.intervalo} keyboardType="number-pad" />
            <View style={estilos.rapidos}>
              {RAPIDOS.map((d) => (
                <Pressable key={d} onPress={() => set('intervalo')(String(d))} accessibilityRole="button" style={[estilos.rapido, editor.intervalo === String(d) && estilos.rapidoActivo]}>
                  <Text style={[estilos.textoRapido, editor.intervalo === String(d) && { color: colores.blanco }]}>{d === 365 ? '1 año' : d === 180 ? '6 meses' : `${d} días`}</Text>
                </Pressable>
              ))}
            </View>
            <BotonDegradado texto="Guardar esquema" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />
            <BotonContorno texto="Cancelar" onPress={() => setEditor(null)} />
            {editor.id ? <BotonContorno texto="Borrar esquema" icono="trash-outline" peligro onPress={borrar} /> : null}
          </Hoja>
        </Aparece>
      ) : (
        <Aparece>
          <Hoja>
            <Chips<Especie>
              etiqueta="Especie"
              valor={especie}
              onCambiar={setEspecie}
              opciones={ESPECIES.map((e) => ({ valor: e.valor, texto: `${e.plural} · ${(lista ?? []).filter((x) => x.especie === e.valor).length}` }))}
            />
          </Hoja>
        </Aparece>
      )}

      {error ? (
        <Aviso imagen={vacios.error} titulo="No se pudo cargar" mensaje="Inténtalo de nuevo." accion="Reintentar" onAccion={recargar} />
      ) : !lista ? (
        <Cargando />
      ) : visibles.length === 0 ? (
        <Aviso imagen={vacios.carnet} titulo={`Sin esquemas para ${textoEspecie(especie).toLowerCase()}`} mensaje="Sin esquema, la app sugiere el intervalo típico del tipo (vacuna 1 año, desparasitación interna 3 meses, externa 1 mes)." accion="Agregar esquema" onAccion={() => abrir()} />
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={espacios.m}>
            {visibles.map((e, i) => (
              <View key={e.id}>
                {i > 0 ? <Separador /> : null}
                <OpcionHoja
                  icono="repeat"
                  imagen={tratamientos[(e.tipo in tratamientos ? e.tipo : 'otro') as TipoTratamiento]}
                  texto={e.vacuna}
                  detalle={`${textoTipo(e.tipo)} · cada ${e.intervalo_dias} días`}
                  onPress={() => abrir(e)}
                />
              </View>
            ))}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  rapidos: { flexDirection: 'row', flexWrap: 'wrap', gap: espacios.s, marginTop: -6 },
  rapido: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: radios.pildora, backgroundColor: colores.cianSuave, borderWidth: 1, borderColor: colores.bordeCian },
  rapidoActivo: { backgroundColor: colores.secundario, borderColor: colores.secundario },
  textoRapido: { fontSize: 13, fontWeight: '700', color: colores.profundo },
});
