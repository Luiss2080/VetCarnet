import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { Aparece, Chips, EncabezadoApp, FilaDato, Hoja, Pantalla, TituloSeccion } from '../../src/components/ui';
import { volver } from '../../src/lib/navegacion';
import { marca } from '../../src/ui/imagenes';
import { colores, espacios } from '../../src/ui/tokens';

type Pestana = 'acerca' | 'terminos' | 'privacidad';

const TERMINOS = [
  ['Uso', 'VetCarnet ayuda a la clínica a llevar las fichas, el carnet de vacunas, los recordatorios y los turnos de sus pacientes. La clínica es responsable de los datos que carga.'],
  ['Cuentas', 'Cada clínica crea su cuenta titular y las de su equipo y tutores. Las contraseñas se guardan cifradas y nadie más que la persona las conoce.'],
  ['Datos clínicos', 'Las fechas sugeridas de las dosis son una ayuda: el veterinario decide siempre la fecha final.'],
  ['Respaldo', 'Los datos viven en este teléfono. Hacer respaldos periódicos es responsabilidad de la clínica.'],
] as const;

const PRIVACIDAD = [
  ['Qué guardamos', 'Nombre y teléfono de los tutores, fichas de las mascotas, dosis, visitas, turnos, reclamos y fotos que elijas. Nada más.'],
  ['Dónde', 'Solo en este teléfono, en una base local. VetCarnet no tiene servidor ni envía datos a terceros.'],
  ['Cuándo salen', 'Únicamente cuando tú compartes un carnet, un resumen o un mensaje de WhatsApp, o exportas un respaldo.'],
  ['Borrar', 'Puedes borrar cualquier ficha o tutor desde la app; el borrado incluye sus dosis, visitas y turnos.'],
] as const;

export default function Acerca() {
  const router = useRouter();
  const [pestana, setPestana] = useState<Pestana>('acerca');
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Acerca de VetCarnet" subtitulo={`Versión ${version}`} onAtras={() => volver(router)} />}>
      <Aparece>
        <Hoja>
          <Chips<Pestana>
            etiqueta="Sección"
            valor={pestana}
            onCambiar={setPestana}
            opciones={[
              { valor: 'acerca', texto: 'La app', icono: 'information-circle' },
              { valor: 'terminos', texto: 'Términos', icono: 'document-text' },
              { valor: 'privacidad', texto: 'Privacidad', icono: 'lock-closed' },
            ]}
          />
        </Hoja>
      </Aparece>

      {pestana === 'acerca' ? (
        <Aparece key="a" indice={1}>
          <Hoja relleno={espacios.xl} style={{ alignItems: 'center', gap: espacios.s }}>
            <Image source={marca.icono} style={estilos.logo} accessibilityIgnoresInvertColors />
            <Text style={estilos.nombre}>VetCarnet</Text>
            <Text style={estilos.gris}>Ficha de mascotas y carnet de vacunas digital, con recordatorio de la próxima dosis.</Text>
            <View style={{ alignSelf: 'stretch', marginTop: espacios.m }}>
              <FilaDato etiqueta="Versión" valor={version} />
              <FilaDato etiqueta="Funciona sin internet" valor="Sí" />
              <FilaDato etiqueta="Datos" valor="Guardados en este teléfono" />
              <FilaDato etiqueta="Licencia" valor="MIT" separador={false} />
            </View>
          </Hoja>
        </Aparece>
      ) : (
        <Aparece key={pestana} indice={1}>
          <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
            <TituloSeccion titulo={pestana === 'terminos' ? 'Términos de uso' : 'Política de privacidad'} icono={pestana === 'terminos' ? 'document-text' : 'lock-closed'} />
            {(pestana === 'terminos' ? TERMINOS : PRIVACIDAD).map(([t, d]) => (
              <View key={t} style={{ gap: 4 }}>
                <Text style={estilos.subtitulo}>{t}</Text>
                <Text style={estilos.texto}>{d}</Text>
              </View>
            ))}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  logo: { width: 84, height: 84, borderRadius: 22 },
  nombre: { fontSize: 22, fontWeight: '900', color: colores.tinta },
  gris: { fontSize: 14, color: colores.gris, textAlign: 'center', lineHeight: 20 },
  subtitulo: { fontSize: 15, fontWeight: '800', color: colores.tinta },
  texto: { fontSize: 14, color: colores.gris, lineHeight: 21 },
});
