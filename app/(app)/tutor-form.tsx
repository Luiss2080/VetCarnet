import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { Aparece, BotonDegradado, Campo, Cargando, EncabezadoApp, FilaCampos, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { Restringido } from '../../src/components/vet';
import { guardarTutor, obtenerTutor } from '../../src/db/mascotas';
import { useAvisoCambios } from '../../src/hooks/useAvisoCambios';
import { volver } from '../../src/lib/navegacion';
import { validarTutor, type Errores, type FormTutor } from '../../src/lib/validacion';
import { espacios } from '../../src/ui/tokens';

export default function PantallaTutorForm() {
  return (
    <Restringido accion="gestionarTutores" titulo="Tutor">
      <TutorForm />
    </Restringido>
  );
}

function TutorForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editando = id ? Number(id) : null;
  const db = useSQLiteContext();
  const router = useRouter();
  const dialogos = useDialogos();
  const vacio: FormTutor = { nombre: '', telefono: '', direccion: '' };
  const [f, setF] = useState<FormTutor>(vacio);
  const [inicial, setInicial] = useState<FormTutor | null>(editando ? null : vacio);
  const [errores, setErrores] = useState<Errores<FormTutor>>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!editando) return;
    obtenerTutor(db, editando).then((t) => {
      if (!t) return;
      const d = { nombre: t.nombre, telefono: t.telefono ?? '', direccion: t.direccion ?? '' };
      setF(d);
      setInicial(d);
    });
  }, [db, editando]);

  const { permitirSalida } = useAvisoCambios(!!inicial && JSON.stringify(f) !== JSON.stringify(inicial) && !guardando);
  // Al corregir un campo, su error se borra.
  const set = (k: keyof FormTutor) => (v: string) => {
    setErrores((e) => ({ ...e, [k]: undefined }));
    setF((p) => ({ ...p, [k]: v }));
  };

  async function guardar() {
    const e = validarTutor(f);
    setErrores(e);
    if (Object.keys(e).length) return;
    setGuardando(true);
    try {
      const nuevo = await guardarTutor(db, f, editando ?? undefined);
      permitirSalida();
      await dialogos.avisar({ titulo: 'Guardado correctamente.', mensaje: `${f.nombre.trim()} quedó en la lista de tutores.`, tipo: 'exito' });
      if (editando) volver(router);
      else router.replace({ pathname: '/tutor/[id]', params: { id: nuevo } });
    } catch {
      dialogos.avisar({ titulo: 'No se pudo guardar.', mensaje: 'Inténtalo de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo={editando ? 'Editar tutor' : 'Nuevo tutor'} subtitulo="Contacto para los recordatorios" onAtras={() => volver(router, '/tutores')} />}
      pie={<BotonDegradado texto="Guardar tutor" icono="checkmark-circle-outline" onPress={guardar} cargando={guardando} />}
    >
      {!inicial ? (
        <Cargando />
      ) : (
        <Aparece>
          <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
            <TituloSeccion titulo="Datos del tutor" subtitulo="Datos mínimos: se pueden borrar cuando quieras" />
            <FilaCampos>
              <Campo etiqueta="Nombre y apellido" icono="person-outline" placeholder="Carlos Ríos" value={f.nombre} onChangeText={set('nombre')} error={errores.nombre} autoCapitalize="words" />
              <Campo etiqueta="Teléfono (WhatsApp)" icono="call-outline" placeholder="70012345" value={f.telefono} onChangeText={set('telefono')} error={errores.telefono} keyboardType="phone-pad" ayuda="8 dígitos; se agrega el 591 al escribir por WhatsApp" />
            </FilaCampos>
            <Campo etiqueta="Dirección" icono="location-outline" placeholder="Opcional" value={f.direccion} onChangeText={set('direccion')} error={errores.direccion} autoCapitalize="sentences" />
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}
