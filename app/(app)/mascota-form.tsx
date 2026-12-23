import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Aparece, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, FilaCampos, Hoja, OpcionHoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { CampoFecha, Restringido, SelectorImagen } from '../../src/components/vet';
import { crearMascotaConTutor, guardarMascota, homonimas, listarTutores, obtenerMascota } from '../../src/db/mascotas';
import type { Tutor } from '../../src/db/tipos';
import { useAvisoCambios } from '../../src/hooks/useAvisoCambios';
import { claveEspecie, ESPECIES, SEXOS, textoEspecie, type Especie, type Sexo } from '../../src/lib/catalogo';
import { hoyISO } from '../../src/lib/fechas';
import { volver } from '../../src/lib/navegacion';
import { leerNumero, validarMascota, type Errores, type FormMascota } from '../../src/lib/validacion';
import { especies as imagenes } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';

const VACIO: FormMascota = {
  tutorId: '',
  tutorNombre: '',
  tutorTelefono: '',
  nombre: '',
  especie: '',
  raza: '',
  sexo: 'sin-dato',
  nacimiento: '',
  peso: '',
  color: '',
  notas: '',
};

export default function PantallaFormularioMascota() {
  return (
    <Restringido accion="gestionarMascotas" titulo="Ficha de mascota">
      <FormularioMascota />
    </Restringido>
  );
}

function FormularioMascota() {
  const params = useLocalSearchParams<{ id?: string; tutor?: string }>();
  const editando = params.id ? Number(params.id) : null;
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const [inicial, setInicial] = useState<FormMascota | null>(editando ? null : { ...VACIO, tutorId: params.tutor ?? '' });
  const [f, setF] = useState<FormMascota>({ ...VACIO, tutorId: params.tutor ?? '' });
  const [tutores, setTutores] = useState<Tutor[]>([]);
  const [nuevoTutor, setNuevoTutor] = useState(false);
  const [errores, setErrores] = useState<Errores<FormMascota>>({});
  const [iguales, setIguales] = useState<{ tutor: string; especie: string }[]>([]);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    listarTutores(db).then((t) => {
      setTutores(t);
      if (!editando && t.length === 0) setNuevoTutor(true);
    });
    if (editando) {
      obtenerMascota(db, editando).then((m) => {
        if (!m) return;
        const datos: FormMascota = {
          tutorId: String(m.dueno_id),
          tutorNombre: '',
          tutorTelefono: '',
          nombre: m.nombre,
          especie: claveEspecie(m.especie),
          raza: m.raza ?? '',
          sexo: m.sexo,
          nacimiento: m.nacimiento ?? '',
          peso: m.peso ? String(m.peso).replace('.', ',') : '',
          color: m.color ?? '',
          notas: m.notas ?? '',
        };
        setF(datos);
        setInicial(datos);
      });
    }
  }, [db, editando]);

  // RP-01: dos mascotas pueden llamarse igual; se avisa sin impedirlo.
  useEffect(() => {
    const nombre = f.nombre.trim();
    const t = setTimeout(() => {
      if (nombre.length < 2) setIguales([]);
      else homonimas(db, nombre, editando ?? undefined).then(setIguales).catch(() => undefined);
    }, 250);
    return () => clearTimeout(t);
  }, [db, f.nombre, editando]);

  const hayCambios = !!inicial && JSON.stringify(f) !== JSON.stringify(inicial);
  const { permitirSalida } = useAvisoCambios(hayCambios && !guardando);
  // Al corregir un campo, su error se borra.
  const set = (k: keyof FormMascota) => (v: string) => {
    setErrores((e) => ({ ...e, [k]: undefined }));
    setF((p) => ({ ...p, [k]: v }));
  };
  const tutor = useMemo(() => tutores.find((t) => String(t.id) === f.tutorId), [tutores, f.tutorId]);

  function elegirTutor() {
    dialogos.opciones('Elige el tutor', [
      ...tutores.map((t) => ({
        icono: 'person' as const,
        texto: t.nombre,
        detalle: `${t.telefono || 'Sin teléfono'} · ${t.mascotas} ${t.mascotas === 1 ? 'mascota' : 'mascotas'}`,
        marcada: String(t.id) === f.tutorId,
        onPress: () => {
          setNuevoTutor(false);
          setF((p) => ({ ...p, tutorId: String(t.id) }));
        },
      })),
      {
        icono: 'person-add' as const,
        texto: 'Tutor nuevo',
        detalle: 'Cargar nombre y teléfono aquí mismo',
        onPress: () => {
          setNuevoTutor(true);
          setF((p) => ({ ...p, tutorId: '' }));
        },
      },
    ]);
  }

  async function guardar() {
    const datos = nuevoTutor ? { ...f, tutorId: '' } : f;
    const e = validarMascota(datos, hoyISO());
    if (!nuevoTutor && !f.tutorId) e.tutorId = 'Elige el tutor';
    setErrores(e);
    if (Object.keys(e).length) {
      dialogos.avisar({ titulo: 'Revisa el formulario', mensaje: 'Hay datos que faltan o no son válidos; están marcados en rojo.', tipo: 'aviso' });
      return;
    }
    setGuardando(true);
    try {
      const mascota = {
        nombre: f.nombre.trim(),
        especie: f.especie,
        raza: f.raza.trim() || null,
        sexo: f.sexo,
        nacimiento: f.nacimiento || null,
        peso: leerNumero(f.peso),
        color: f.color.trim() || null,
        notas: f.notas.trim() || null,
      };
      let id: number;
      if (nuevoTutor) id = await crearMascotaConTutor(db, { nombre: f.tutorNombre, telefono: f.tutorTelefono, direccion: '' }, mascota);
      else id = await guardarMascota(db, { ...mascota, dueno_id: Number(f.tutorId) }, editando ?? undefined);
      permitirSalida();
      await dialogos.avisar({ titulo: 'Guardado correctamente.', mensaje: editando ? `La ficha de ${mascota.nombre} quedó actualizada.` : `${mascota.nombre} ya tiene su carnet. Ahora puedes aplicarle su primera dosis.`, tipo: 'exito' });
      if (editando) volver(router);
      else router.replace({ pathname: '/mascota/[id]', params: { id } });
    } catch (err) {
      console.error(err);
      dialogos.avisar({ titulo: 'No se pudo guardar.', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo={editando ? 'Editar ficha' : 'Nueva mascota'} subtitulo={editando ? f.nombre : 'Ficha y carnet de vacunas'} onAtras={() => volver(router, '/mascotas')} />}
      pie={<BotonDegradado texto={editando ? 'Guardar cambios' : 'Crear ficha'} icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />}
    >
      {!inicial ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <TituloSeccion titulo="Tutor/a" subtitulo="Quién trae a la mascota" />
              {nuevoTutor ? (
                <>
                  <FilaCampos>
                    <Campo etiqueta="Nombre del tutor" icono="person-outline" placeholder="Nombre y apellido" value={f.tutorNombre} onChangeText={set('tutorNombre')} error={errores.tutorNombre} autoCapitalize="words" />
                    <Campo etiqueta="Teléfono (WhatsApp)" icono="call-outline" placeholder="70012345" value={f.tutorTelefono} onChangeText={set('tutorTelefono')} error={errores.tutorTelefono} keyboardType="phone-pad" ayuda="Para enviarle los recordatorios" />
                  </FilaCampos>
                  {tutores.length > 0 ? (
                    <OpcionHoja icono="people-outline" texto="Elegir un tutor que ya existe" detalle={`${tutores.length} en la clínica`} onPress={elegirTutor} variante="oscuro" />
                  ) : null}
                </>
              ) : (
                <View style={{ gap: 6 }}>
                  <View style={[estilos.selector, errores.tutorId ? { borderColor: colores.peligro } : null]}>
                    <OpcionHoja
                      icono={tutor ? 'person' : 'person-add-outline'}
                      texto={tutor ? tutor.nombre : 'Elegir tutor'}
                      detalle={tutor ? tutor.telefono || 'Sin teléfono' : 'Toca para elegir o crear uno nuevo'}
                      onPress={elegirTutor}
                    />
                  </View>
                  {errores.tutorId ? <Text style={estilos.error}>{errores.tutorId}</Text> : null}
                </View>
              )}
            </Hoja>
          </Aparece>

          <Aparece indice={1}>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <TituloSeccion titulo="Mascota" subtitulo="Los datos que aparecen en el carnet" />
              <FilaCampos>
                <Campo etiqueta="Nombre" icono="paw-outline" placeholder="Toby" value={f.nombre} onChangeText={set('nombre')} error={errores.nombre} autoCapitalize="words" />
                <Campo etiqueta="Raza" icono="ribbon-outline" placeholder="Mestizo, caniche, siamés…" value={f.raza} onChangeText={set('raza')} error={errores.raza} autoCapitalize="sentences" />
              </FilaCampos>
              {iguales.length > 0 ? (
                <View style={estilos.aviso} accessibilityLiveRegion="polite">
                  <Ionicons name="information-circle" size={18} color={colores.oscuro} />
                  <Text style={estilos.avisoTexto}>
                    Dos mascotas pueden llamarse igual. Ya hay {iguales.length === 1 ? 'otra' : `${iguales.length}`} con este nombre:{' '}
                    {iguales.map((x) => `${textoEspecie(x.especie).toLowerCase()} de ${x.tutor}`).join(', ')}.
                  </Text>
                </View>
              ) : null}
              <SelectorImagen<Especie>
                etiqueta="Especie"
                valor={f.especie as Especie | ''}
                onCambiar={set('especie')}
                error={errores.especie}
                tamano={74}
                opciones={ESPECIES.map((e) => ({ valor: e.valor, texto: e.texto, imagen: imagenes[e.valor] }))}
              />
              <FilaCampos>
              <View style={{ gap: 6 }}>
                <Text style={estilos.etiqueta}>Sexo</Text>
                <Chips<Sexo>
                  etiqueta="Sexo"
                  valor={f.sexo as Sexo}
                  onCambiar={set('sexo')}
                  opciones={SEXOS.map((s) => ({ valor: s.valor, texto: s.texto, icono: s.valor === 'macho' ? 'male' : s.valor === 'hembra' ? 'female' : 'help' }))}
                />
              </View>
              <CampoFecha etiqueta="Fecha de nacimiento" valor={f.nacimiento} onCambiar={set('nacimiento')} maximo={hoyISO()} opcional error={errores.nacimiento} ayuda="Aproximada si no se sabe; sirve para calcular la edad" icono="gift-outline" />
              </FilaCampos>
              <View style={estilos.fila}>
                <View style={{ flex: 1 }}>
                  <Campo etiqueta="Peso (kg)" icono="scale-outline" placeholder="12,5" value={f.peso} onChangeText={set('peso')} error={errores.peso} keyboardType="decimal-pad" />
                </View>
                <View style={{ flex: 1 }}>
                  <Campo etiqueta="Color" icono="color-palette-outline" placeholder="Dorado" value={f.color} onChangeText={set('color')} error={errores.color} />
                </View>
              </View>
              <Campo etiqueta="Notas" icono="document-text-outline" placeholder="Alergias, carácter, cuidados…" value={f.notas} onChangeText={set('notas')} error={errores.notas} multiline />
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  selector: { borderWidth: 1.5, borderColor: colores.linea, borderRadius: 18, paddingHorizontal: espacios.s },
  error: { color: colores.peligro, fontSize: 12.5, fontWeight: '600', marginLeft: 12 },
  etiqueta: { fontSize: 13, fontWeight: '700', color: colores.tinta, marginLeft: 4 },
  fila: { flexDirection: 'row', gap: espacios.m },
  aviso: { flexDirection: 'row', gap: 8, backgroundColor: colores.cianSuave, borderRadius: 14, padding: espacios.m, borderWidth: 1, borderColor: colores.bordeCian, marginTop: -6 },
  avisoTexto: { flex: 1, fontSize: 13, color: colores.profundo, lineHeight: 18 },
});
