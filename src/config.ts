import type { Config } from './lib/modelo';

// Formularios y consultas propios de esta app.
export const config: Config = {
  uno: "mascota",
  resumen: {"etiqueta":"Total en consultas","dinero":true,"sql":"SELECT COALESCE(SUM(costo),0) AS v FROM consultas WHERE mascota_id = ?"},
  campos: [{"etiqueta":"Dueño","tipo":"texto"},{"etiqueta":"Teléfono","tipo":"texto?"},{"etiqueta":"Nombre de la mascota","tipo":"texto"},{"etiqueta":"Especie","tipo":"texto"}],
  insertar: [{"sql":"INSERT INTO duenos (nombre, telefono) VALUES (?, ?)","args":[0,1]},{"sql":"INSERT INTO mascotas (dueno_id, nombre, especie) VALUES (?, ?, ?)","args":["prev",2,3]}],
  listar: "SELECT m.id, m.nombre AS titulo, m.especie || ' · ' || d.nombre AS detalle FROM mascotas m JOIN duenos d ON d.id = m.dueno_id ORDER BY m.nombre",
  secciones: [{"titulo":"Vacunas","campos":[{"etiqueta":"Vacuna","tipo":"texto"},{"etiqueta":"Fecha (AAAA-MM-DD)","tipo":"fecha"},{"etiqueta":"Próxima dosis (AAAA-MM-DD)","tipo":"fecha?"}],"insertar":{"sql":"INSERT INTO vacunas (mascota_id, nombre, fecha, proxima) VALUES (?, ?, ?, ?)","args":["id",0,1,2]},"listar":"SELECT id, nombre AS titulo, fecha || COALESCE(' · próxima ' || proxima,'') AS detalle FROM vacunas WHERE mascota_id = ? ORDER BY fecha DESC"},{"titulo":"Consultas","campos":[{"etiqueta":"Motivo","tipo":"texto"},{"etiqueta":"Tratamiento","tipo":"texto?"},{"etiqueta":"Costo (Bs)","tipo":"numero"}],"insertar":{"sql":"INSERT INTO consultas (mascota_id, motivo, tratamiento, costo, fecha) VALUES (?, ?, ?, ?, ?)","args":["id",0,1,2,"hoy"]},"listar":"SELECT id, motivo AS titulo, fecha || ' · Bs ' || costo || COALESCE(' · ' || tratamiento,'') AS detalle FROM consultas WHERE mascota_id = ? ORDER BY id DESC"}],
};
