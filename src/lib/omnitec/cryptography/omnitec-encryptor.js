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
  /* const source = '6c7ff7b444da';
  const encrypted = OmnitecEncryptor.encrypt(source);
  console.log('Encrypted:', encrypted); */

  const data = '8LPygaVC8u3gfIVCHZlAelld8aO5P7Kcd5IFVMnmdpHNBeVc1Cltlgmn1Ef3Uu7O8JIhgD79cacfVuUHctBMmneO32Igfdlm1gqOVgllHAdHUVKAdAmDndeN1gUoIcem1gPAf8mY3p1bUegH8odBKqnV8xBCcM7ZdvNdqMO33v1qOgg7cL3yeOK93G7EH8ea1KPVqYgfH71HBBVed2PHlNeg1MUvPOmHdZN3gqfVHxHIBmmbcvPe7YnH1hev1OKCHvN3NLVC8vcyUyBf8oNHKPKBdAfqVrlfcZP7V1evH2cdBcgH8vyCmeK189fqfNe83prcHle6cE1gBPVycCyceylIHKNVOlnB89qV1EK33G3lgBOg11cOKK7I1HgcfrmBdZy91FgfHa3gU7mF19I3mfehcoVxc17q3vI7HVgf3J3IO1UC3hea7gKFHPB5VhlgHKIVc97A3a18f7VqHJrn75nOdulxgrmH19Pm3vB33oHKVunaHh8le67A8EN3Vm7b1vNnHLn5HvdHUlOK3LHamqncdv7acG7rHEqgOlgPHC1CgqVl1FPaeLeO3vlxBDe132IdVfVH3v13VmgU81UFmnld1Jl6fNKIchqyVIKO1ec1gVVdOhVDOxfcgx1aHngMUngVV53yUNUbB78Yf6d7gNOlBrOBUHBeBgBIVlVvBNONUdVEV2UNg7fyOtV7BgUP'

  const decrypted = OmnitecEncryptor.decrypt(data);
  console.log('Decrypted:', decrypted);
  //console.log('Correct:', source === decrypted);
})();
