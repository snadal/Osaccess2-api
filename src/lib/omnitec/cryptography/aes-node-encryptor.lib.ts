import crypto from 'crypto';

export class AESNodeCryptor {
  private key: Buffer;
  private iv: Buffer;

  /**
   * Mimics Node.js crypto.createCipher and crypto.createDecipher behavior using EVP_BytesToKey.
   * @param password - The password string used to derive the key and IV.
   */
  constructor(password: string = '59b86e1cd846369051e9d9386e104e0c') {
    if (typeof password !== 'string') {
      throw new Error('Password must be a string.');
    }

    // Derive key and IV using EVP_BytesToKey.
    const { key, iv } = this.evpBytesToKey(
      Buffer.from(password, 'utf-8'),
      32,
      16,
    );
    this.key = key;
    this.iv = iv;
  }

  /**
   * Encrypts data using AES-256-CBC and encodes the result with Base64.
   * @param data - The plaintext string to encrypt.
   * @returns Base64-encoded ciphertext.
   */
  encrypt(data: string): string {
    const cipher = crypto.createCipheriv('aes-256-cbc', this.key, this.iv);
    const encrypted = Buffer.concat([
      cipher.update(data, 'utf8'),
      cipher.final(),
    ]);
    return encrypted.toString('base64');
  }

  /**
   * Decrypts Base64-encoded ciphertext using AES-256-CBC.
   * @param encryptedData - Base64-encoded ciphertext.
   * @returns Decrypted plaintext string.
   */
  decrypt(encryptedData: string): string {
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

  /**
   * Derives the key and IV using OpenSSL's EVP_BytesToKey accessCredential with MD5.
   * @param password - The password buffer.
   * @param keyLen - The desired key length.
   * @param ivLen - The desired IV length.
   * @returns An object containing the key and IV.
   */
  private evpBytesToKey(
    password: Buffer,
    keyLen: number,
    ivLen: number,
  ): { key: Buffer; iv: Buffer } {
    let dtot: Buffer = Buffer.alloc(0);
    let d: Buffer = Buffer.alloc(0);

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
}

// Example Usage.
/* (async () => {
  const ciphertext = 'AJcyxnZdnl08pyNFXs7e9Fwd6WR15BgEVAEocsEntL0=';

  // Initialize the cryptor.
  const cryptor = new AESNodeCryptor();

  // Decrypt the data.
  try {
    const decrypted = cryptor.decrypt(ciphertext);
    console.log('Decrypted:', decrypted);
  } catch (error) {
    console.error(error.message);
  }
})(); */
