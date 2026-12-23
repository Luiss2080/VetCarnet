/**
 * Tokens de diseño de VetCarnet (fórmula CrucePass) para NativeWind.
 * Son los mismos valores de src/ui/tokens.ts: cambiar un color es tocar los dos archivos.
 * @type {import('tailwindcss').Config}
 */
module.exports = {
  darkMode: 'class', // el modo oscuro queda fuera; evita errores de NativeWind con el tema del sistema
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
        gris: { DEFAULT: '#64748B', claro: '#94A3B8' },
        linea: '#E2E8F0',
        'cian-claro': '#CFFAFE',
        'cian-suave': '#ECFEFF',
        'borde-cian': '#A5F3FC',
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
