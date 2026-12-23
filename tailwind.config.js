/**
 * Tokens de diseño de VetCarnet (fórmula CrucePass) para NativeWind.
 * Son los mismos valores de src/ui/tokens.ts: cambiar un color es tocar los dos archivos.
 * @type {import('tailwindcss').Config}
 */
module.exports = {
  // Tema oscuro por clase: la persona elige Claro / Oscuro / Sistema en Preferencias (colorScheme.set() de NativeWind).
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        profundo: '#164E63',
        oscuro: '#0E7490',
        secundario: '#0891B2',
        primario: '#06B6D4',
        acento: { DEFAULT: '#F97316', oscuro: '#C2410C' },
        exito: { DEFAULT: '#10B981', oscuro: '#047857' },
        aviso: { DEFAULT: '#F59E0B', oscuro: '#92400E' },
        peligro: { DEFAULT: '#DC2626', claro: '#FEE2E2' },
        fondo: '#F0F9FB',
        tinta: '#0F172A',
        gris: { DEFAULT: '#5F6F86', claro: '#94A3B8' },
        linea: '#E2E8F0',
        'cian-claro': '#CFFAFE',
        'cian-suave': '#ECFEFF',
        'borde-cian': '#A5F3FC',
        // Paleta oscura (variantes dark:). Los mismos valores están en src/ui/tema.ts para los estilos en línea.
        noche: {
          fondo: '#071A21',
          superficie: '#0F2731',
          suave: '#163642',
          cian: '#1A4452',
          borde: '#24576A',
          tinta: '#E6F4F7',
          gris: '#9DB7C1',
          linea: '#21424F',
          marca: '#67E8F9',
          peligro: '#FCA5A5',
          'peligro-claro': '#3B1A1E',
          exito: '#123A30',
          'exito-texto': '#6EE7B7',
          aviso: '#3A2E10',
          'aviso-texto': '#FCD34D',
        },
      },
      borderRadius: {
        tarjeta: '24px',
        boton: '18px',
        campo: '16px',
        icono: '14px',
        pildora: '999px',
      },
      boxShadow: {
        // Sombra de hojas y tarjetas de CrucePass: 0 4 16 tinta al 7 %.
        hoja: '0 4px 16px rgba(15, 23, 42, 0.07)',
        flotante: '0 6px 16px rgba(15, 23, 42, 0.25)',
      },
      spacing: { xs: '4px', s: '8px', m: '12px', l: '16px', xl: '20px', xxl: '24px' },
    },
  },
  plugins: [],
};
