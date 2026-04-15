// Importaciones necesarias.
import LockUtil from "../util/lock-util.js";
import PasswordManager from "./password-manager.js";

/**
 * Clase LockManager para manejar la generación de contraseñas basadas en datos de cerraduras.
 */
export default class LockManager {
  /**
   * Genera una contraseña basada en los datos de la cerradura y otros parámetros.
   * @param {string} lockData - Datos codificados de la cerradura.
   * @param {string} type - Tipo de contraseña a generar (e.g., "PERIOD").
   * @param {number} begin - Tiempo de inicio en milisegundos.
   * @param {number} end - Tiempo de fin en milisegundos.
   * @param {boolean} isExclusive - Indica si es una contraseña exclusiva.
   * @returns {string} - Contraseña generada.
   * @throws {Error} - Si ocurre un error durante la generación.
   */
  static generatePassword(lockData, type, begin, end, isExclusive) {
    try {
      //--------------------------------------------------------------
      // PASO 1. Decodificación de datos

      // Convertir el type de index a valor de string.
      type = LockUtil.getTypeByIndex(type);

      // Decodificar lockData
      const decodedLockData = LockUtil.decodeLockData(lockData);
      const jsonDecodedLockData = JSON.parse(decodedLockData);
      // console.log("decodedLockData", jsonDecodedLockData);

      // Decodificar pwdInfo
      const decodedPwdInfo = LockUtil.decodePwdInfo(
        jsonDecodedLockData.pwdInfo,
        jsonDecodedLockData.timestamp
      );
      const jsonDecodedPwdInfo = JSON.parse(decodedPwdInfo);
      // console.log("jsonDecodedPwdInfo", jsonDecodedPwdInfo);

      // Obtener el año del timestamp de `begin`
      const yearToFind = new Date(begin).getFullYear().toString();
      // console.log("yearToFind", yearToFind);

      // Buscar el objeto que contiene el año coincidente en pwdInfo
      const selectedPwdInfo = jsonDecodedPwdInfo.find(
        (pwdInfo) => pwdInfo.year === yearToFind
      );

      if (!selectedPwdInfo) {
        throw new Error(
          "No se encontró información de contraseña para el año especificado."
        );
      }
      //console.log("selectedPwdInfo", selectedPwdInfo);

      // Este valor es un index, que funciona para type 1 y 2. No esta implementado. Faltaria su codigo.
      // type 3 no lo usa.
      const numGenerated = 1;

      //--------------------------------------------------------------
      // PASO 2. Generación del código de acceso

      const { code: ycode, secretKey: mcode } = selectedPwdInfo;

      // Generar la contraseña utilizando PasswordManager
      const password = PasswordManager.createPwd(
        type,
        begin,
        end,
        ycode,
        mcode,
        isExclusive,
        numGenerated
      );

      // console.log("Password generated:", password);
      return password;
    } catch (error) {
      console.error("Error en el procesamiento de datos:", error.message);
      throw error;
    }
  }
}
