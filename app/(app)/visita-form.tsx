import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { Aparece, Aviso, BotonContorno, BotonDegradado, Campo, Cargando, EncabezadoApp, FilaCampos, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { CampoFecha, Restringido } from '../../src/components/vet';
import { obtenerMascota } from '../../src/db/mascotas';
import { borrarVisita, guardarVisita, obtenerVisita } from '../../src/db/visitas';
import { useAvisoCambios } from '../../src/hooks/useAvisoCambios';
import { hoyISO } from '../../src/lib/fechas';
import { volver } from '../../src/lib/navegacion';
import { usePermiso } from '../../src/lib/sesion';
import { leerNumero, validarVisita, type Errores, type FormVisita } from '../../src/lib/validacion';
import { vacios } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

export default function PantallaVisita() {
  return (
    <Restringido accion="registrarVisitas" titulo="Visita">
      <FormularioVisita />
    </Restringido>
  );
}

function FormularioVisita() {
  const params = useLocalSearchParams<{ mascota: string; id?: string }>();
  const mascotaId = Number(params.mascota);
  const editando = params.id ? Number(params.id) : null;
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const borra = usePermiso('borrar');
  const vacio: FormVisita = { fecha: hoyISO(), motivo: '', diagnostico: '', tratamiento: '', costo: '', peso: '' };
  const [f, setF] = useState<FormVisita>(vacio);
  const [inicial, setInicial] = useState<FormVisita | null>(editando ? null : vacio);
  const [nombre, setNombre] = useState('');
  const [errores, setErrores] = useState<Errores<FormVisita>>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    obtenerMascota(db, mascotaId).then((m) => setNombre(m?.nombre ?? ''));
    if (editando) {
      obtenerVisita(db, editando).then((v) => {
        if (!v) return;
        const d: FormVisita = {
          fecha: v.fecha,
          motivo: v.motivo,
          diagnostico: v.diagnostico ?? '',
          tratamiento: v.tratamiento ?? '',
          costo: String(v.costo).replace('.', ','),
          peso: v.peso ? String(v.peso).replace('.', ',') : '',
        };
        setF(d);
        setInicial(d);
      });
    }
  }, [db, mascotaId, editando]);

  const hayCambios = !!inicial && JSON.stringify(f) !== JSON.stringify(inicial);
  const { permitirSalida } = useAvisoCambios(hayCambios && !guardando);
  // Al corregir un campo, su error se borra.
  const set = (k: keyof FormVisita) => (v: string) => {
    setErrores((e) => ({ ...e, [k]: undefined }));
    setF((p) => ({ ...p, [k]: v }));
  };

  async function guardar() {
    const e = validarVisita(f, hoyISO());
    setErrores(e);
    if (Object.keys(e).length) return;
    setGuardando(true);
    try {
      await guardarVisita(
        db,
        {
          mascota_id: mascotaId,
          fecha: f.fecha,
          motivo: f.motivo,
          diagnostico: f.diagnostico.trim() || null,
          tratamiento: f.tratamiento.trim() || null,
          costo: leerNumero(f.costo) ?? 0,
          peso: leerNumero(f.peso),
        },
        editando ?? undefined,
      );
      permitirSalida();
      await dialogos.avisar({ titulo: 'Guardado correctamente.', mensaje: `La visita quedó en el historial de ${nombre}.`, tipo: 'exito' });
      volver(router);
    } catch {
      dialogos.avisar({ titulo: 'No se pudo guardar.', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  async function borrar() {
    if (!editando) return;
    const ok = await dialogos.confirmar({ titulo: '¿Borrar esta visita?', mensaje: 'Esta acción no se puede deshacer.', tipo: 'aviso', peligro: true, textoAceptar: 'Borrar' });
    if (!ok) return;
    await borrarVisita(db, editando);
    permitirSalida();
    volver(router);
  }

  if (!mascotaId) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Nueva visita" onAtras={() => volver(router)} />}>
        <Aviso imagen={vacios.visitas} titulo="Elige primero la mascota" mensaje="Las visitas se registran desde la ficha de cada mascota." accion="Ir a mascotas" onAccion={() => router.replace('/mascotas')} />
      </Pantalla>
    );
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo={editando ? 'Editar visita' : 'Nueva visita'} subtitulo={nombre ? `Historial de ${nombre}` : undefined} onAtras={() => volver(router)} />}
      pie={<BotonDegradado texto="Guardar visita" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />}
    >
      {!inicial ? (
        <Cargando />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <TituloSeccion titulo="Consulta" subtitulo="Motivo, diagnóstico y tratamiento" />
              <FilaCampos>
                <CampoFecha etiqueta="Fecha" valor={f.fecha} onCambiar={set('fecha')} maximo={hoyISO()} error={errores.fecha} />
                <Campo etiqueta="Motivo" icono="help-buoy-outline" placeholder="Control anual, vómitos, cojera…" value={f.motivo} onChangeText={set('motivo')} error={errores.motivo} autoCapitalize="sentences" />
              </FilaCampos>
              <FilaCampos>
                <Campo etiqueta="Diagnóstico" icono="pulse-outline" placeholder="Opcional" value={f.diagnostico} onChangeText={set('diagnostico')} error={errores.diagnostico} autoCapitalize="sentences" />
                <Campo etiqueta="Tratamiento" icono="medical-outline" placeholder="Medicación, dosis y días" value={f.tratamiento} onChangeText={set('tratamiento')} error={errores.tratamiento} multiline />
              </FilaCampos>
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
              <TituloSeccion titulo="Cobro y control" />
              <FilaCampos>
                <Campo etiqueta="Costo (Bs)" icono="cash-outline" placeholder="150" value={f.costo} onChangeText={set('costo')} error={errores.costo} keyboardType="decimal-pad" ayuda="Escribe 0 si no se cobró" />
                <Campo etiqueta="Peso (kg)" icono="scale-outline" placeholder="Opcional" value={f.peso} onChangeText={set('peso')} error={errores.peso} keyboardType="decimal-pad" ayuda="Actualiza el peso de la ficha" />
              </FilaCampos>
            </Hoja>
          </Aparece>
          {editando && borra ? (
            <Aparece indice={2}>
              <BotonContorno texto="Borrar visita" icono="trash-outline" peligro onPress={borrar} />
            </Aparece>
          ) : null}
        </>
      )}
    </Pantalla>
  );
}
