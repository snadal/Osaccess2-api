// Importaciones necesarias del módulo 'crypto'.
import { createCipheriv, createDecipheriv } from "crypto";

/**
 * Clase AESUtil para manejar la codificación y decodificación AES-128-CBC.
 */
export default class AESUtil {
  /**
   * Codifica datos usando AES-128-CBC.
   * @param {string|Buffer} data - Datos a codificar.
   * @param {Buffer} key - Clave AES de 16 bytes.
   * @param {Buffer} iv - Vector de inicialización (IV) de 16 bytes.
   * @returns {Buffer} - Datos codificados.
   * @throws {Error} - Lanza un error si la codificación falla.
   */
  static encode(data, key, iv) {
    try {
      // Validación de los parámetros
      if (!Buffer.isBuffer(key) || key.length !== 16) {
        throw new Error("La clave AES (key) debe ser un Buffer de 16 bytes.");
      }

      if (!Buffer.isBuffer(iv) || iv.length !== 16) {
        throw new Error(
          "El vector de inicialización (iv) debe ser un Buffer de 16 bytes."
        );
      }

      // Crear el cifrador AES-128-CBC
      const cipher = createCipheriv("aes-128-cbc", key, iv);

      // Codificar los datos y concatenar los resultados
      const encrypted = Buffer.concat([
        cipher.update(data, typeof data === "string" ? "utf8" : undefined),
        cipher.final(),
      ]);

      return encrypted;
    } catch (error) {
      throw new Error(`Error al codificar los datos: ${error.message}`);
    }
  }

  /**
   * Decodifica datos usando AES-128-CBC.
   * @param {Buffer} data - Datos a decodificar.
   * @param {Buffer} key - Clave AES de 16 bytes.
   * @param {Buffer} iv - Vector de inicialización (IV) de 16 bytes.
   * @returns {Buffer} - Datos decodificados.
   * @throws {Error} - Lanza un error si la decodificación falla.
   */
  static decode(data, key, iv) {
    try {
      // Validación de los parámetros
      if (!Buffer.isBuffer(data)) {
        throw new Error("Los datos a decodificar deben ser un Buffer.");
      }

      if (!Buffer.isBuffer(key) || key.length !== 16) {
        throw new Error("La clave AES (key) debe ser un Buffer de 16 bytes.");
      }

      if (!Buffer.isBuffer(iv) || iv.length !== 16) {
        throw new Error(
          "El vector de inicialización (iv) debe ser un Buffer de 16 bytes."
        );
      }

      // Crear el descifrador AES-128-CBC
      const decipher = createDecipheriv("aes-128-cbc", key, iv);

      // Decodificar los datos y concatenar los resultados
      const decrypted = Buffer.concat([
        decipher.update(data),
        decipher.final(),
      ]);

      return decrypted;
    } catch (error) {
      throw new Error(`Error al decodificar los datos: ${error.message}`);
    }
  }
}
