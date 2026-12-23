import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Aparece, Aviso, BotonDegradado, Campo, Cargando, EncabezadoApp, FilaCampos, Hoja, OpcionHoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { CampoFecha, Miniatura, Restringido, SelectorImagen } from '../../src/components/vet';
import { datosClinica } from '../../src/db/ajustes';
import { guardarDosis, obtenerDosis } from '../../src/db/dosis';
import { listarEsquemas, type EsquemaFila } from '../../src/db/esquemas';
import { listarMascotas } from '../../src/db/mascotas';
import type { MascotaLista } from '../../src/db/tipos';
import { useAvisoCambios } from '../../src/hooks/useAvisoCambios';
import { sugerirProxima } from '../../src/lib/carnet';
import { claveEspecie, textoEspecie, TIPOS, type TipoTratamiento } from '../../src/lib/catalogo';
import { fechaCorta, hoyISO, sumarDias } from '../../src/lib/fechas';
import { volver } from '../../src/lib/navegacion';
import { reprogramarAvisos } from '../../src/lib/notificaciones';
import { useSesion } from '../../src/lib/sesion';
import { leerNumero, validarDosis, type Errores, type FormDosis } from '../../src/lib/validacion';
import { tratamientos, vacios } from '../../src/ui/imagenes';
import { colores, espacios, radios } from '../../src/ui/tokens';

export default function PantallaAplicarDosis() {
  return (
    <Restringido accion="aplicarDosis" titulo="Aplicar dosis">
      <AplicarDosis />
    </Restringido>
  );
}

function AplicarDosis() {
  const params = useLocalSearchParams<{ mascota?: string; tipo?: string; id?: string; nombre?: string }>();
  const editando = params.id ? Number(params.id) : null;
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const sesion = useSesion();
  const hoy = hoyISO();
  const vacio: FormDosis = {
    mascotaId: params.mascota ?? '',
    tipo: params.tipo ?? 'vacuna',
    nombre: params.nombre ?? '',
    lote: '',
    fecha: hoy,
    proxima: '',
    peso: '',
    nota: '',
  };
  const [f, setF] = useState<FormDosis>(vacio);
  const [inicial, setInicial] = useState<FormDosis | null>(editando ? null : vacio);
  const [mascotas, setMascotas] = useState<MascotaLista[] | null>(null);
  const [esquemas, setEsquemas] = useState<EsquemaFila[]>([]);
  const [proximaTocada, setProximaTocada] = useState(!!editando);
  const [errores, setErrores] = useState<Errores<FormDosis>>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    listarMascotas(db).then(setMascotas);
    listarEsquemas(db).then(setEsquemas);
    if (editando) {
      obtenerDosis(db, editando).then((d) => {
        if (!d) return;
        const datos: FormDosis = {
          mascotaId: String(d.mascota_id),
          tipo: d.tipo,
          nombre: d.nombre,
          lote: d.lote ?? '',
          fecha: d.fecha,
          proxima: d.proxima ?? '',
          peso: d.peso ? String(d.peso).replace('.', ',') : '',
          nota: d.nota ?? '',
        };
        setF(datos);
        setInicial(datos);
      });
    }
  }, [db, editando]);

  const mascota = mascotas?.find((m) => String(m.id) === f.mascotaId);
  const especie = mascota ? claveEspecie(mascota.especie) : '';
  const sugerencia = f.fecha && /^\d{4}-\d{2}-\d{2}$/.test(f.fecha) && f.nombre.trim() ? sugerirProxima(f.fecha, especie, f.nombre, f.tipo, esquemas) : null;
  const opcionesProducto = esquemas.filter((e) => e.especie === especie && e.tipo === f.tipo);

  // HU-02: la próxima dosis se calcula sola mientras el veterinario no la cambie (RP-02).
  const proxima = proximaTocada ? f.proxima : (sugerencia?.fecha ?? '');

  const hayCambios = !!inicial && JSON.stringify({ ...f, proxima: '' }) !== JSON.stringify({ ...inicial, proxima: '' });
  const { permitirSalida } = useAvisoCambios(hayCambios && !guardando);
  // Al corregir un campo, su error se borra.
  const set = (k: keyof FormDosis) => (v: string) => {
    setErrores((e) => ({ ...e, [k]: undefined }));
    setF((p) => ({ ...p, [k]: v }));
  };

  function elegirMascota() {
    dialogos.opciones(
      'Elige la mascota',
      (mascotas ?? []).map((m) => ({
        icono: 'paw' as const,
        texto: `${m.nombre} · ${textoEspecie(m.especie)}`,
        detalle: `${m.tutor}${m.raza ? ` · ${m.raza}` : ''}`,
        marcada: String(m.id) === f.mascotaId,
        onPress: () => setF((p) => ({ ...p, mascotaId: String(m.id) })),
      })),
    );
  }

  async function guardar() {
    const e = validarDosis({ ...f, proxima }, hoy);
    setErrores(e);
    if (Object.keys(e).length) {
      dialogos.avisar({ titulo: 'Revisa el formulario', mensaje: 'Hay datos que faltan o no son válidos; están marcados en rojo.', tipo: 'aviso' });
      return;
    }
    setGuardando(true);
    try {
      const r = await guardarDosis(
        db,
        {
          mascota_id: Number(f.mascotaId),
          nombre: f.nombre,
          tipo: f.tipo,
          fecha: f.fecha,
          proxima: proxima || null,
          lote: f.lote.trim() || null,
          peso: leerNumero(f.peso),
          nota: f.nota.trim() || null,
          aplicada_por: sesion?.nombre ?? null,
        },
        editando ?? undefined,
      );
      datosClinica(db).then((c) => reprogramarAvisos(db, c.avisos));
      permitirSalida();
      const partes = [proxima ? `Próxima dosis: ${fechaCorta(proxima)}.` : 'Sin refuerzo programado.'];
      if (r.cumplidas) partes.push(`Aplicar la dosis cancela el aviso: la aplicación anterior de ${f.nombre.trim()} quedó cumplida.`);
      await dialogos.avisar({ titulo: 'Guardado correctamente.', mensaje: partes.join('\n\n'), tipo: 'exito' });
      if (editando) volver(router);
      else router.replace({ pathname: '/mascota/[id]', params: { id: f.mascotaId } });
    } catch (err) {
      console.error(err);
      dialogos.avisar({ titulo: 'No se pudo guardar.', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  if (mascotas && mascotas.length === 0) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Aplicar dosis" onAtras={() => volver(router)} />}>
        <Aviso imagen={vacios.mascotas} titulo="Primero, una mascota" mensaje="Para aplicar una vacuna hace falta la ficha de la mascota." accion="Crear ficha" iconoAccion="add-circle-outline" onAccion={() => router.replace('/mascota-form')} />
      </Pantalla>
    );
  }

  const cambiada = !!sugerencia && !!proxima && proxima !== sugerencia.fecha;

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo={editando ? 'Editar aplicación' : 'Aplicar dosis'} subtitulo={mascota ? `${mascota.nombre} · ${mascota.tutor}` : 'Vacuna o desparasitación'} onAtras={() => volver(router)} />}
      pie={<BotonDegradado texto={editando ? 'Guardar cambios' : 'Registrar aplicación'} icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />}
    >
      {!inicial || !mascotas ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <TituloSeccion titulo="Paciente" />
              <View style={[estilos.selector, errores.mascotaId ? { borderColor: colores.peligro } : null]}>
                {mascota ? (
                  <Pressable style={estilos.filaMascota} onPress={elegirMascota} accessibilityRole="button" accessibilityLabel={`Mascota: ${mascota.nombre}. Cambiar`}>
                    <Miniatura especie={mascota.especie} tamano={48} />
                    <View style={{ flex: 1 }}>
                      <Text style={estilos.nombre}>{mascota.nombre}</Text>
                      <Text style={estilos.gris}>
                        {textoEspecie(mascota.especie)} · {mascota.tutor}
                      </Text>
                    </View>
                    <Text style={estilos.cambiar}>Cambiar</Text>
                  </Pressable>
                ) : (
                  <OpcionHoja icono="paw-outline" texto="Elegir mascota" detalle={`${mascotas.length} en la clínica`} onPress={elegirMascota} />
                )}
              </View>
              {errores.mascotaId ? <Text style={estilos.error}>{errores.mascotaId}</Text> : null}
            </Hoja>
          </Aparece>

          <Aparece indice={1}>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <TituloSeccion titulo="Tratamiento" subtitulo="Producto, lote y fecha de aplicación" />
              <SelectorImagen<TipoTratamiento>
                etiqueta="Tipo"
                valor={f.tipo as TipoTratamiento}
                onCambiar={(v) => setF((p) => ({ ...p, tipo: v }))}
                error={errores.tipo}
                tamano={78}
                opciones={TIPOS.map((t) => ({ valor: t.valor, texto: t.corto, imagen: tratamientos[t.valor] }))}
              />
              <Campo etiqueta="Producto o vacuna" icono="flask-outline" placeholder="Antirrábica, séxtuple…" value={f.nombre} onChangeText={set('nombre')} error={errores.nombre} autoCapitalize="sentences" />
              {opcionesProducto.length > 0 ? (
                <View style={estilos.sugeridos}>
                  {opcionesProducto.map((e) => {
                    const activa = e.vacuna.toLowerCase() === f.nombre.trim().toLowerCase();
                    return (
                      <Pressable
                        key={e.id}
                        onPress={() => setF((p) => ({ ...p, nombre: e.vacuna }))}
                        accessibilityRole="button"
                        accessibilityLabel={`Usar ${e.vacuna}`}
                        style={[estilos.sugerido, activa && estilos.sugeridoActivo]}
                      >
                        <Text style={[estilos.textoSugerido, activa && { color: colores.blanco }]}>{e.vacuna}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}
              <FilaCampos>
                <Campo etiqueta="Lote" icono="barcode-outline" placeholder="Número de lote del frasco" value={f.lote} onChangeText={set('lote')} error={errores.lote} autoCapitalize="characters" />
                <CampoFecha etiqueta="Fecha de aplicación" valor={f.fecha} onCambiar={set('fecha')} maximo={hoy} error={errores.fecha} />
              </FilaCampos>
            </Hoja>
          </Aparece>

          <Aparece indice={2}>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <TituloSeccion titulo="Próxima dosis" subtitulo="Se calcula con el esquema de la especie" />
              {sugerencia ? (
                <View style={estilos.calculo}>
                  <Ionicons name="calculator" size={20} color={colores.oscuro} />
                  <Text style={estilos.calculoTexto}>
                    Sugerida: <Text style={estilos.fuerte}>{fechaCorta(sugerencia.fecha)}</Text> ({sugerencia.intervalo} días,{' '}
                    {sugerencia.origen === 'esquema' ? 'según el esquema' : 'intervalo típico del tipo'})
                  </Text>
                </View>
              ) : (
                <Text style={estilos.gris}>Escribe el producto para sugerir la fecha, o elígela a mano.</Text>
              )}
              <CampoFecha
                etiqueta="Fecha de la próxima dosis"
                valor={proxima}
                onCambiar={(v) => {
                  setProximaTocada(true);
                  set('proxima')(v);
                }}
                minimo={f.fecha ? sumarDias(f.fecha, 1) : undefined}
                opcional
                error={errores.proxima}
                icono="alarm-outline"
                placeholder="Sin refuerzo"
              />
              {cambiada ? (
                <View style={estilos.aviso}>
                  <Ionicons name="create" size={18} color={colores.avisoOscuro} />
                  <Text style={estilos.avisoTexto}>El veterinario puede cambiar la fecha sugerida: se usará la que elegiste.</Text>
                  <Pressable
                    onPress={() => {
                      setProximaTocada(false);
                    }}
                    accessibilityRole="button"
                    hitSlop={6}
                  >
                    <Text style={estilos.cambiar}>Usar sugerida</Text>
                  </Pressable>
                </View>
              ) : null}
            </Hoja>
          </Aparece>

          <Aparece indice={3}>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <TituloSeccion titulo="Control" subtitulo="Opcional" />
              <FilaCampos>
                <Campo etiqueta="Peso del día (kg)" icono="scale-outline" placeholder={mascota?.peso ? String(mascota.peso).replace('.', ',') : '12,5'} value={f.peso} onChangeText={set('peso')} error={errores.peso} keyboardType="decimal-pad" ayuda="Si es de hoy, actualiza el peso de la ficha" />
                <Campo etiqueta="Nota" icono="chatbox-ellipses-outline" placeholder="Reacción, dosis de cachorro…" value={f.nota} onChangeText={set('nota')} error={errores.nota} />
              </FilaCampos>
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  selector: { borderWidth: 1.5, borderColor: colores.linea, borderRadius: 18, paddingHorizontal: espacios.s },
  filaMascota: { flexDirection: 'row', alignItems: 'center', gap: espacios.m, paddingVertical: espacios.m },
  nombre: { fontSize: 16, fontWeight: '800', color: colores.tinta },
  gris: { fontSize: 13.5, color: colores.gris },
  cambiar: { fontSize: 13.5, fontWeight: '800', color: colores.oscuro },
  error: { color: colores.peligro, fontSize: 12.5, fontWeight: '600', marginLeft: 12, marginTop: -8 },
  sugeridos: { flexDirection: 'row', flexWrap: 'wrap', gap: espacios.s, marginTop: -6 },
  sugerido: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: radios.pildora, backgroundColor: colores.cianSuave, borderWidth: 1, borderColor: colores.bordeCian },
  sugeridoActivo: { backgroundColor: colores.secundario, borderColor: colores.secundario },
  textoSugerido: { fontSize: 13, fontWeight: '700', color: colores.profundo },
  calculo: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colores.cianSuave, borderRadius: 14, padding: espacios.m },
  calculoTexto: { flex: 1, fontSize: 13.5, color: colores.profundo, lineHeight: 19 },
  fuerte: { fontWeight: '800' },
  aviso: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FEF3C7', borderRadius: 14, padding: espacios.m },
  avisoTexto: { flex: 1, fontSize: 13, color: colores.avisoOscuro, lineHeight: 18 },
});
