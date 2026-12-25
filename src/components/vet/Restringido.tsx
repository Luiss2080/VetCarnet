import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';

import type { Accion } from '../../lib/roles';
import { usePermiso } from '../../lib/sesion';
import { volver } from '../../lib/navegacion';
import { Aviso, EncabezadoApp, Pantalla } from '../ui';

/** RP-05: solo entra personal autorizado. Muestra un aviso en lugar de la pantalla si falta el permiso. */
export function Restringido({ accion, titulo, children }: { accion: Accion; titulo: string; children: ReactNode }) {
  const router = useRouter();
  const permitido = usePermiso(accion);
  if (permitido) return <>{children}</>;
  return (
    <Pantalla encabezado={<EncabezadoApp titulo={titulo} onAtras={() => volver(router)} />}>
      <Aviso
        icono="lock-closed-outline"
        titulo="Solo entra personal autorizado."
        mensaje="Esta sección es del personal de la clínica. Si crees que deberías verla, pide acceso al veterinario titular."
        accion="Volver al inicio"
        iconoAccion="home-outline"
        onAccion={() => router.replace('/')}
      />
    </Pantalla>
  );
}
