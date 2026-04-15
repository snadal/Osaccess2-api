// Importaciones necesarias.
import AESUtil from "./aes-util.js";

/**
 * Clase LockUtil para manejar la decodificación de datos de la cerradura.
 */
export default class LockUtil {
  /**
   * Devuelve el tipo de repetición basado en el índice proporcionado.
   * @param {number} index - Índice que representa un tipo de repetición.
   * @returns {string|null} - Tipo de repetición correspondiente al índice, o null si el índice no es válido.
   */
  static getTypeByIndex(index) {
    // Mapa de índices a los tipos de repetición
    const typeMap = {
      1: "ONCE",
      2: "PERMANENT",
      3: "PERIOD",
      4: "DELETE",
      5: "WEEKENDREP",
      6: "DAILYREP",
      7: "WORKDAYREP",
      8: "MONDAYREP",
      9: "TUESDAYREP",
      10: "WEDNESDAYREP",
      11: "THURSDAYREP",
      12: "FRIDAYREP",
      13: "SATURDAYREP",
      14: "SUNDAYREP",
    };

    // Devuelve el tipo de repetición correspondiente al índice o null si no existe en el mapa
    return typeMap[index] || null;
  }

  /**
   * Decodifica la cadena de datos de la cerradura.
   * @param {string} encodedStr - Cadena codificada en base64 que contiene los datos de la cerradura.
   * @returns {string} - Datos decodificados de la cerradura en formato UTF-8.
   * @throws {Error} - Si ocurre un error durante la decodificación.
   */
  static decodeLockData(encodedStr) {
    try {
      // Decodificar la cadena base64 a un Buffer.
      const encodedBuffer = Buffer.from(encodedStr, "base64");

      // Separar los datos y el MAC (últimos 6 bytes).
      const dataWithoutMac = encodedBuffer.slice(0, -6);
      const macBytes = encodedBuffer.slice(-6);

      // Obtener el MAC en formato de cadena.
      const lockMac = this.getMacByByteArray(macBytes, true);

      // Construir la clave AES a partir del MAC.
      const aesKeyString = lockMac.substring(0, 9) + lockMac.substring(10);
      const aesKey = Buffer.from(aesKeyString, "utf8");

      // Verificar que la clave AES tenga 16 bytes.
      if (aesKey.length !== 16) {
        throw new Error("La clave AES debe tener 16 bytes");
      }

      // Decodificar los datos utilizando AES.
      const decodedData = AESUtil.decode(dataWithoutMac, aesKey, aesKey);

      // Retornar los datos decodificados como cadena UTF-8.
      return decodedData.toString("utf8");
    } catch (error) {
      throw new Error(
        `Error al decodificar los datos de la cerradura: ${error.message}`
      );
    }
  }

  /**
   * Decodifica la información de la contraseña utilizando el pwdInfo y el timestamp.
   * @param {string} pwdInfo - Información de la contraseña codificada en base64.
   * @param {string|number} timestamp - Timestamp asociado con la contraseña.
   * @returns {string} - Información de la contraseña decodificada.
   * @throws {Error} - Si ocurre un error durante la decodificación.
   */
  static decodePwdInfo(pwdInfo, timestamp) {
    try {
      // Normalizar la cadena pwdInfo reemplazando espacios y eliminando espacios en blanco.
      pwdInfo = pwdInfo.replace(/ /g, "+").replace(/\s+/g, "");

      // Asegurar que el timestamp sea una cadena de texto
      timestamp = String(timestamp);

      // Ajustar el timestamp a 16 caracteres
      const timestampLengthDifference = 16 - timestamp.length;
      if (timestampLengthDifference > 0) {
        // Rellenar con ceros si es más corto
        timestamp = timestamp + "0".repeat(timestampLengthDifference);
      } else if (timestampLengthDifference < 0) {
        // Recortar si es más largo
        timestamp = timestamp.substring(0, 16);
      }

      // Decodificar pwdInfo de base64 a bytes
      const pwdInfoBytes = Buffer.from(pwdInfo, "base64");

      // Convertir el timestamp a bytes para usar como clave y vector de inicialización.
      const keyBytes = Buffer.from(timestamp, "utf8");

      // Decodificar la información de la contraseña utilizando AES.
      const decodedPwdInfo = AESUtil.decode(pwdInfoBytes, keyBytes, keyBytes);

      // Retornar la información decodificada como cadena.
      return decodedPwdInfo.toString("utf8");
    } catch (error) {
      throw new Error(
        `Error al decodificar la información de la contraseña: ${error.message}`
      );
    }
  }

  /**
   * Convierte un array de bytes en una dirección MAC en formato de cadena.
   * @param {Buffer} bytes - Array de bytes que representa la dirección MAC.
   * @param {boolean} isHighInFront - Indica si los bytes están en orden de bits altos primero.
   * @returns {string} - Dirección MAC en formato de cadena (ejemplo: "AA:BB:CC:DD:EE:FF").
   * @throws {Error} - Si el array de bytes no tiene la longitud correcta.
   */
  static getMacByByteArray(bytes, isHighInFront) {
    // Verificar que el array de bytes tenga exactamente 6 elementos.
    if (!Buffer.isBuffer(bytes) || bytes.length !== 6) {
      throw new Error("La dirección MAC debe ser un array de 6 bytes.");
    }

    const macParts = [];

    // Iterar sobre los bytes y construir cada parte de la dirección MAC.
    for (let i = 0; i < 6; i++) {
      // Determinar el índice del byte según el orden especificado.
      const index = isHighInFront ? i : 5 - i;
      const byte = bytes[index];

      // Convertir el byte a una cadena hexadecimal de dos dígitos.
      const hexString = byte.toString(16).padStart(2, "0").toUpperCase();

      macParts.push(hexString);
    }

    // Unir las partes con dos puntos para formar la dirección MAC completa.
    return macParts.join(":");
  }
}
