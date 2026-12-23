import '../global.css';
import '../src/ui/nativewind';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DialogosProvider } from '../src/components/ui';
import { EscalaTexto } from '../src/components/ui/Texto';
import { escalaDe, usePreferencias } from '../src/lib/preferencias';
import { colores } from '../src/ui/tokens';

export default function RootLayout() {
  const p = usePreferencias();
  return (
    <EscalaTexto.Provider value={escalaDe(p.texto)}>
      <SafeAreaProvider>
        <DialogosProvider>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colores.fondo } }}>
            <Stack.Screen name="(app)" />
            <Stack.Screen name="login" options={{ gestureEnabled: false }} />
            <Stack.Screen name="registro" />
            <Stack.Screen name="recuperar" />
            <Stack.Screen name="bienvenida" options={{ animation: 'fade' }} />
          </Stack>
        </DialogosProvider>
      </SafeAreaProvider>
    </EscalaTexto.Provider>
  );
}
