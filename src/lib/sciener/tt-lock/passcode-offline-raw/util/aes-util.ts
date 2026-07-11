import { createCipheriv, createDecipheriv } from 'crypto';

export default class AESUtil {
  static encode(data: string | Buffer, key: Buffer, iv: Buffer): Buffer {
    if (!Buffer.isBuffer(key) || key.length !== 16) {
      throw new Error('AES key must be a 16-byte Buffer.');
    }

    if (!Buffer.isBuffer(iv) || iv.length !== 16) {
      throw new Error('Initialization vector (iv) must be a 16-byte Buffer.');
    }

    const cipher = createCipheriv('aes-128-cbc', key, iv);
    const encrypted =
      typeof data === 'string'
        ? Buffer.concat([cipher.update(data, 'utf8'), cipher.final()])
        : Buffer.concat([cipher.update(data), cipher.final()]);

    return encrypted;
  }

  static decode(data: Buffer, key: Buffer, iv: Buffer): Buffer {
    if (!Buffer.isBuffer(data)) {
      throw new Error('Data to decode must be a Buffer.');
    }

    if (!Buffer.isBuffer(key) || key.length !== 16) {
      throw new Error('AES key must be a 16-byte Buffer.');
    }

    if (!Buffer.isBuffer(iv) || iv.length !== 16) {
      throw new Error('Initialization vector (iv) must be a 16-byte Buffer.');
    }

    const decipher = createDecipheriv('aes-128-cbc', key, iv);

    return Buffer.concat([decipher.update(data), decipher.final()]);
  }
}
