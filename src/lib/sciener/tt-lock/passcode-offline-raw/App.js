import LockManager from "./controller/lock-manager.js";

// Datos.
const lockData =
  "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";
const type = 3; // Tipo PERIOD.
const begin = 1742428800000; // Timestamp de inicio en milliseconds. 1742428800000 Thursday, 20 March 2025 0:00:00
const end = 1742601600000; // Timestamp de fin. 1742601600000 Saturday, 22 March 2025 0:00:00
const isExclusive = false; // Por defecto false.

try {
  const password = LockManager.generatePassword(
    lockData,
    type,
    begin,
    end,
    isExclusive
  );
  console.log("Contraseña generada:", password);
} catch (error) {
  console.error("Error al generar la contraseña:", error.message);
}

/*
- lockData se obtiene del APIOnPremise.
- begin y end son timestamps en milisegundos.
- types:
  1: 'ONCE',
  2: 'PERMANENT',
  3: 'PERIOD',
  4: 'DELETE',
  5: 'WEEKENDREP',
  6: 'DAILYREP',
  7: 'WORKDAYREP',
  8: 'MONDAYREP',
  9: 'TUESDAYREP',
  10: 'WEDNESDAYREP',
  11: 'THURSDAYREP',
  12: 'FRIDAYREP',
  13: 'SATURDAYREP',
  14: 'SUNDAYREP',
*/
