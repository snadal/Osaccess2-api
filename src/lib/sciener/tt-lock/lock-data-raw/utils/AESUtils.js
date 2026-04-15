// AESUtils.js
const crypto = require("crypto");

class AESUtils {
  /**
   * Codifica datos usando AES-128-CBC.
   * @param {string} data - Datos a codificar.
   * @param {Buffer} key - Clave AES.
   * @param {Buffer} iv - Vector de inicialización (IV).
   * @returns {Buffer} - Datos codificados.
   */
  static encode(data, key, iv) {
    const cipher = crypto.createCipheriv("aes-128-cbc", key, iv);
    return Buffer.concat([cipher.update(data, "utf8"), cipher.final()]);
  }

  /**
   * Decodifica datos usando AES-128-CBC.
   * @param {Buffer} data - Datos a decodificar.
   * @param {Buffer} key - Clave AES.
   * @param {Buffer} iv - Vector de inicialización (IV).
   * @returns {Buffer} - Datos decodificados.
   */
  static decode(data, key, iv) {
    const decipher = crypto.createDecipheriv("aes-128-cbc", key, iv);
    return Buffer.concat([decipher.update(data), decipher.final()]);
  }
}

module.exports = AESUtils;
