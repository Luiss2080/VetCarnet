import { Tabs, useRouter } from 'expo-router';

import { BarraInferior, useReducirMovimiento, type Pestana } from '../../../src/components/ui';
import { useSesion } from '../../../src/lib/sesion';

const PERSONAL: Record<string, Pestana> = {
  index: { icono: 'home-outline', iconoActivo: 'home', titulo: 'Inicio' },
  mascotas: { icono: 'paw-outline', iconoActivo: 'paw', titulo: 'Mascotas' },
  accion: { icono: 'eyedrop', iconoActivo: 'eyedrop', titulo: 'Aplicar' },
  agenda: { icono: 'calendar-outline', iconoActivo: 'calendar', titulo: 'Agenda' },
  ajustes: { icono: 'settings-outline', iconoActivo: 'settings', titulo: 'Ajustes' },
};

const TUTOR: Record<string, Pestana> = {
  ...PERSONAL,
  mascotas: { icono: 'paw-outline', iconoActivo: 'paw', titulo: 'Mis mascotas' },
  accion: { icono: 'calendar-number', iconoActivo: 'calendar-number', titulo: 'Pedir turno' },
  agenda: { icono: 'calendar-outline', iconoActivo: 'calendar', titulo: 'Turnos' },
};

export default function TabsLayout() {
  const router = useRouter();
  const sesion = useSesion();
  const tutor = sesion?.rol === 'tutor';
  const reducir = useReducirMovimiento();
  return (
    <Tabs
      // Transición entre pestañas: las pantallas se deslizan apenas al cambiar (sin movimiento si se pidió reducirlo).
      screenOptions={{ headerShown: false, animation: reducir ? 'none' : 'shift' }}
      tabBar={(props) => (
        <BarraInferior
          {...props}
          pestanas={tutor ? TUTOR : PERSONAL}
          central="accion"
          onCentral={() => router.push(tutor ? '/reserva-nueva' : '/aplicar-dosis')}
        />
      )}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="mascotas" />
      <Tabs.Screen name="accion" />
      <Tabs.Screen name="agenda" />
      <Tabs.Screen name="ajustes" />
    </Tabs>
  );
}
