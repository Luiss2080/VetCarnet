/** Preguntas frecuentes de la pantalla Ayuda, según quién las lee. */
export type Pregunta = { pregunta: string; respuesta: string; para: 'todos' | 'personal' | 'tutor' };

export const PREGUNTAS: Pregunta[] = [
  { para: 'todos', pregunta: '¿Necesito internet para usar VetCarnet?', respuesta: 'No. Todo se guarda en este teléfono. Solo necesitas conexión para enviar mensajes por WhatsApp o compartir el carnet.' },
  { para: 'personal', pregunta: '¿Cómo se calcula la próxima dosis?', respuesta: 'Al aplicar una dosis, la app suma el intervalo del esquema de esa especie y vacuna. Puedes cambiar la fecha sugerida antes de guardar.' },
  { para: 'personal', pregunta: '¿Qué pasa con el aviso cuando aplico la dosis?', respuesta: 'Se cancela solo: la dosis anterior queda cumplida y deja de aparecer en recordatorios y avisos.' },
  { para: 'personal', pregunta: '¿Cómo aviso al tutor?', respuesta: 'En Recordatorios toca WhatsApp en la dosis: se abre el chat con el mensaje armado con tu plantilla. Después márcala como avisada.' },
  { para: 'personal', pregunta: '¿Cómo respondo un pedido de turno?', respuesta: 'Abre la bandeja de turnos, entra al pedido y elige Confirmar, Proponer otra fecha o Rechazar. El tutor ve la respuesta en sus avisos.' },
  { para: 'personal', pregunta: '¿Cómo guardo una copia de los datos?', respuesta: 'En Ajustes, Respaldo y restauración: exporta un archivo JSON y guárdalo fuera del teléfono. Con ese archivo recuperas todo.' },
  { para: 'tutor', pregunta: '¿Cómo pido un turno?', respuesta: 'Toca Pedir turno en el centro de la barra, elige la mascota, la fecha y la franja. La clínica confirma o te propone otra fecha.' },
  { para: 'tutor', pregunta: '¿Puedo compartir el carnet de mi mascota?', respuesta: 'Sí. Abre la mascota, toca Carnet y luego Compartir: se genera un PDF con todas las dosis y lotes.' },
  { para: 'tutor', pregunta: 'Veo un dato equivocado en la ficha', respuesta: 'Escríbenos desde Reclamos y sugerencias en esta misma pantalla, o llama a la clínica. Solo la clínica puede editar la ficha.' },
  { para: 'todos', pregunta: '¿Puedo marcar mascotas favoritas?', respuesta: 'Sí. En la ficha de la mascota toca la estrella. Las favoritas aparecen primero en el inicio y en su propia lista.' },
  { para: 'todos', pregunta: '¿Cómo apago las animaciones o agrando el texto?', respuesta: 'En Ajustes, Preferencias. Ahí también puedes apagar los avisos dentro de la app.' },
];

export function preguntasPara(rol: string): Pregunta[] {
  const tutor = rol === 'tutor';
  return PREGUNTAS.filter((p) => p.para === 'todos' || (tutor ? p.para === 'tutor' : p.para === 'personal'));
}
