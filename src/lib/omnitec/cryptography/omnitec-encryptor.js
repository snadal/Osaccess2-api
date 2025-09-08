export class OmnitecEncryptor {
  static ENCRYPTION_KEY = '932984ff84e6f4d11b9dff0d05abe78c';
  static CODEC_A = 'BfghFGH189AxyPIoE2lmn7eKtuvCDbcd3LMYZapqrNJ56VUO';
  static CODEC_B = '5D7C69148B2FA3E0';

  /**
   * Convert an ASCII string into a bytes array.
   * @param {string} text - The input string.
   * @returns {Buffer} A Buffer representing the ASCII encoding of the string.
   */
  static stringToArrayBytes(text) {
    return Buffer.from(text, 'ascii');
  }

  /**
   * Convert a bytes array into an ASCII string.
   * @param {Buffer} array - The bytes array.
   * @returns {string} The ASCII string.
   */
  static arrayBytesToString(array) {
    return array.toString('ascii');
  }

  /**
   * Encrypt the given source string using XOR with a predefined encryption key.
   * After XOR, it encodes the result to hex, then transforms each hex character
   * based on CODEC_B and CODEC_A.
   * @param {string} source - The plain text string to encrypt.
   * @returns {string} The encrypted string.
   */
  static encrypt(source) {
    const sourceBytes = this.stringToArrayBytes(source);
    const keyBytes = this.stringToArrayBytes(this.ENCRYPTION_KEY);

    let j = 0;
    const xorResult = [];
    for (const byte of sourceBytes) {
      j += 1;
      if (j >= keyBytes.length) {
        j = 1;
      }
      xorResult.push(byte ^ keyBytes[j]);
    }

    const xorBytes = Buffer.from(xorResult);
    const xorHex = xorBytes.toString('hex').toUpperCase();

    const encryptChars = [];
    for (const char of xorHex) {
      const pos = this.CODEC_B.indexOf(char);
      if (pos < 0) {
        encryptChars.push(char);
      } else {
        const randomNumber = Math.floor(Math.random() * 3);
        const start = pos * 3 + randomNumber;
        encryptChars.push(this.CODEC_A[start]);
      }
    }

    return encryptChars.join('');
  }

  /**
   * Decrypt the given cipher string using the reverse of the encryption process.
   * @param {string} cipher - The encrypted string.
   * @returns {string} The decrypted plain text string.
   * @throws {Error} If the cipher does not have the expected format.
   */
  static decrypt(cipher) {
    if (cipher.length % 2 !== 0) {
      throw new Error('The cipher does not have the expected format');
    }

    const xorHexChars = [];
    for (const char of cipher) {
      const pos = this.CODEC_A.indexOf(char);
      if (pos < 0) {
        xorHexChars.push(char);
      } else {
        xorHexChars.push(this.CODEC_B[Math.floor(pos / 3)]);
      }
    }

    const xorHex = xorHexChars.join('');
    const xorBytes = Buffer.from(xorHex, 'hex');

    const keyBytes = this.stringToArrayBytes(this.ENCRYPTION_KEY);
    let j = 0;
    const sourceBytes = [];
    for (const byte of xorBytes) {
      j += 1;
      if (j >= keyBytes.length) {
        j = 1;
      }
      sourceBytes.push(byte ^ keyBytes[j]);
    }

    return this.arrayBytesToString(Buffer.from(sourceBytes));
  }
}

// Example Usage
(async () => {
  const source = 'VKbLsx/fZJXp2m5Qeu1RGyPRR3/324SjJQypYwc68+Ut68ku9uftF7YfDjNdSOA3';
  const encrypted = OmnitecEncryptor.encrypt(source);
  console.log('Encrypted:', encrypted);

  const data = 'OcOOVaVAVnBU'

  const decrypted = OmnitecEncryptor.decrypt(data);
  console.log('Decrypted:', decrypted);
  //console.log('Correct:', source === decrypted);
})();
