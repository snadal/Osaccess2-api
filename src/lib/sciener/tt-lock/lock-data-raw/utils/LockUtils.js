// LockUtils.js
const AESUtils = require("./AESUtils");
const MacUtils = require("./MacUtils");

class LockUtils {
  // Constantes para las claves permitidas y ocultas en los datos de la cerradura
  static LOCK_DATA_KEY_ARRAY = [
    "uid",
    "lockName",
    "lockKey",
    "lockMac",
    "lockFlagPos",
    "adminPwd",
    "aesKeyStr",
    "lockVersion",
    "startDate",
    "endDate",
    "timezoneRawOffSet",
    "timezoneRawOffset",
    "specialValue",
    "featureValue",
    "wirelessKeypadFeatureValue",
    "userType",
  ];

  static LOCK_DATA_HIDDEN_KEY_ARRAY = [
    "uid",
    "lockKey",
    "lockFlagPos",
    "adminPwd",
    "aesKeyStr",
    "timezoneRawOffSet",
    "timezoneRawOffset",
  ];

  /**
   * Genera una cadena de datos de cerradura codificada a partir del objeto de la cerradura proporcionado.
   * @param {Object} lock - Objeto de datos de la cerradura.
   * @returns {string} - Datos de la cerradura codificados como cadena base64.
   */
  static getLockData(lock) {
    const lockMac = lock.lockMac || "00:00:00:00:00:00";

    // Filtrar las claves permitidas
    const lockData = {};
    for (const key of Object.keys(lock)) {
      if (this.LOCK_DATA_KEY_ARRAY.includes(key)) {
        lockData[key] = lock[key];
      }
    }

    // Eliminar las claves ocultas
    for (const key of this.LOCK_DATA_HIDDEN_KEY_ARRAY) {
      delete lockData[key];
    }

    // Codificar los datos de la cerradura
    const encodedData = this.encodeLockData(JSON.stringify(lockData), lockMac);
    return encodedData;
  }

  /**
   * Codifica los datos de la cerradura usando AES-128-CBC y añade los bytes de la dirección MAC.
   * @param {string} lockData - Datos de la cerradura a codificar.
   * @param {string} lockMac - Dirección MAC de la cerradura.
   * @returns {string} - Datos de la cerradura codificados como cadena base64.
   */
  static encodeLockData(lockData, lockMac) {
    const aesKeyString = lockMac.substring(0, 9) + lockMac.substring(10);
    const aesKey = Buffer.from(aesKeyString, "utf8");

    if (aesKey.length !== 16) {
      throw new Error("La clave AES debe tener 16 bytes");
    }

    const encodedData = AESUtils.encode(lockData, aesKey, aesKey);
    const macBytes = MacUtils.getByteArrayByMac(lockMac);

    return Buffer.concat([encodedData, macBytes]).toString("base64");
  }

  /**
   * Decodifica la cadena de datos de la cerradura codificada y devuelve los datos decodificados.
   * @param {string} encodedStr - Datos de la cerradura codificados como cadena base64.
   * @returns {string} - Datos de la cerradura decodificados como cadena UTF-8.
   */
  static decodeLockData(encodedStr) {
    const encodedBuffer = Buffer.from(encodedStr, "base64");

    const dataWithoutMac = encodedBuffer.slice(0, -6);
    const macBytes = encodedBuffer.slice(-6);

    const lockMac = MacUtils.getMacByByteArray(macBytes, true);

    const aesKeyString = lockMac.substring(0, 9) + lockMac.substring(10);
    const aesKey = Buffer.from(aesKeyString, "utf8");

    if (aesKey.length !== 16) {
      throw new Error("La clave AES debe tener 16 bytes");
    }

    const decodedData = AESUtils.decode(dataWithoutMac, aesKey, aesKey);
    return decodedData.toString("utf8");
  }
}

module.exports = LockUtils;
