const crypto = require('crypto');

class AESNodeCryptor {
  /**
   * Crea una instancia del cifrador AES usando una contraseña.
   * @param {string} password Contraseña para derivar la clave y el IV.
   */
  constructor(password = '59b86e1cd846369051e9d9386e104e0c') {
    if (typeof password !== 'string') {
      throw new Error('Password must be a string.');
    }
    const result = this._evpBytesToKey(Buffer.from(password, 'utf-8'), 32, 16);
    this.key = result.key;
    this.iv = result.iv;
  }

  /**
   * Deriva la clave y el IV usando el método EVP_BytesToKey de OpenSSL con MD5.
   * @param {Buffer} password Contraseña como buffer.
   * @param {number} keyLen Longitud de la clave.
   * @param {number} ivLen Longitud del IV.
   * @returns {{key: Buffer, iv: Buffer}}
   */
  _evpBytesToKey(password, keyLen, ivLen) {
    let dtot = Buffer.alloc(0);
    let d = Buffer.alloc(0);

    while (dtot.length < keyLen + ivLen) {
      d = crypto
        .createHash('md5')
        .update(Buffer.concat([d, password]))
        .digest();
      dtot = Buffer.concat([dtot, d]);
    }

    return {
      key: dtot.slice(0, keyLen),
      iv: dtot.slice(keyLen, keyLen + ivLen),
    };
  }

  /**
   * Cifra datos usando AES-256-CBC y los codifica en Base64.
   * @param {string} data Texto plano a cifrar.
   * @returns {string} Texto cifrado en Base64.
   */
  encrypt(data) {
    const cipher = crypto.createCipheriv('aes-256-cbc', this.key, this.iv);
    const encrypted = Buffer.concat([
      cipher.update(data, 'utf8'),
      cipher.final(),
    ]);
    return encrypted.toString('base64');
  }

  /**
   * Descifra datos codificados en Base64 usando AES-256-CBC.
   * @param {string} encryptedData Texto cifrado en Base64.
   * @returns {string} Texto plano descifrado.
   */
  decrypt(encryptedData) {
    try {
      const encryptedBytes = Buffer.from(encryptedData, 'base64');
      const decipher = crypto.createDecipheriv(
        'aes-256-cbc',
        this.key,
        this.iv,
      );
      const decrypted = Buffer.concat([
        decipher.update(encryptedBytes),
        decipher.final(),
      ]);
      return decrypted.toString('utf8');
    } catch (error) {
      console.error(`Decryption error: ${error.message}`);
      throw new Error('Decryption failed.');
    }
  }
}

module.exports = AESNodeCryptor;

// Ejemplo de uso:

(async () => {
  const ciphertext = '2tzNFF859f0Oo6gI8KzBuEFeIT5zrNi4rFenYuBmdPY=';
  console.log('Ciphertext:', ciphertext);

  // Inicializa el cifrador.
  const cryptor = new AESNodeCryptor();

  // Descifra los datos.
  try {
    const decrypted = cryptor.decrypt(ciphertext);
    console.log('Decrypted:', decrypted);
  } catch (error) {
    console.error(error.message);
  }

  //-----------------------------.
  console.log('--------------------------------');

  const text = '848484';
  console.log('Text:', text);

  const encrypted = cryptor.encrypt(text);
  console.log('Encrypted:', encrypted);

  const decrypted = cryptor.decrypt(encrypted);
  console.log('Decrypted:', decrypted);
})();
