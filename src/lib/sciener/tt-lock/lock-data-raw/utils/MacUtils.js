// MacUtils.js
class MacUtils {
  /**
   * Convierte una dirección MAC en un array de bytes.
   * @param {string} mac - Dirección MAC en formato '00:11:22:33:44:55'.
   * @returns {Buffer} - Dirección MAC como array de bytes.
   */
  static getByteArrayByMac(mac) {
    if (!/^([0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2}$/.test(mac)) {
      throw new Error("Formato de dirección MAC inválido");
    }
    return Buffer.from(mac.split(":").map((b) => parseInt(b, 16)));
  }

  /**
   * Convierte un array de bytes en una dirección MAC.
   * @param {Buffer} bytes - Array de bytes de la dirección MAC.
   * @param {boolean} isHighInFront - Indica si los bytes están en orden alto.
   * @returns {string} - Dirección MAC en formato de cadena.
   */
  static getMacByByteArray(bytes, isHighInFront) {
    if (bytes.length !== 6) {
      throw new Error("Longitud de bytes de dirección MAC inválida");
    }
    const macParts = [];
    for (let i = 0; i < 6; i++) {
      const byte = isHighInFront ? bytes[i] : bytes[5 - i];
      macParts.push(byte.toString(16).padStart(2, "0").toUpperCase());
    }
    return macParts.join(":");
  }
}

module.exports = MacUtils;
