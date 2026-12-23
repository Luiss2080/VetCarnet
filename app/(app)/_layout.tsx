import { Redirect, Stack } from 'expo-router';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { migrarBaseDeDatos } from '../../src/db';
import { datosClinica } from '../../src/db/ajustes';
import { obtenerCuenta, sesionDe } from '../../src/db/cuentas';
import { reprogramarAvisos } from '../../src/lib/notificaciones';
import { esPersonal } from '../../src/lib/roles';
import { abrirSesion, cuentaRecordada, useSesion } from '../../src/lib/sesion';
import { colores } from '../../src/ui/tokens';

/** Reprograma los avisos locales al entrar (solo para el personal de la clínica). */
function Avisos({ activo }: { activo: boolean }) {
  const db = useSQLiteContext();
  useEffect(() => {
    if (!activo) return;
    datosClinica(db)
      .then((c) => reprogramarAvisos(db, c.avisos))
      .catch(() => undefined);
  }, [db, activo]);
  return null;
}

/**
 * Zona con sesión: abre la base de la clínica de la cuenta.
 * Sin sesión (o al cerrarla) vuelve al inicio de sesión.
 */
export default function AppLayout() {
  const sesion = useSesion();
  const [revisando, setRevisando] = useState(sesion === null);

  useEffect(() => {
    if (sesion) return;
    (async () => {
      const id = await cuentaRecordada();
      const cuenta = id ? await obtenerCuenta(id) : null;
      if (cuenta) abrirSesion(await sesionDe(cuenta));
    })()
      .catch(() => undefined)
      .finally(() => setRevisando(false));
    // Solo al montar: si después se cierra la sesión, se redirige al login.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!sesion) {
    if (revisando) {
      return (
        <View style={estilos.carga}>
          <ActivityIndicator color={colores.blanco} size="large" />
        </View>
      );
    }
    return <Redirect href="/login" />;
  }

  return (
    <SQLiteProvider key={sesion.base} databaseName={sesion.base} onInit={migrarBaseDeDatos}>
      <Avisos activo={esPersonal(sesion.rol)} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colores.fondo } }} />
    </SQLiteProvider>
  );
}

const estilos = StyleSheet.create({
  carga: { flex: 1, backgroundColor: colores.profundo, alignItems: 'center', justifyContent: 'center' },
});
