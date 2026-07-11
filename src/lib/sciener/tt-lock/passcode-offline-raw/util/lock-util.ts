import AESUtil from './aes-util';

export default class LockUtil {
  static getTypeByIndex(index: number): string | null {
    const typeMap: Record<number, string> = {
      1: 'ONCE',
      2: 'PERMANENT',
      3: 'PERIOD',
      4: 'DELETE',
      5: 'WEEKENDREP',
      6: 'DAILYREP',
      7: 'WORKDAYREP',
      8: 'MONDAYREP',
      9: 'TUESDAYREP',
      10: 'WEDNESDAYREP',
      11: 'THURSDAYREP',
      12: 'FRIDAYREP',
      13: 'SATURDAYREP',
      14: 'SUNDAYREP',
    };

    return typeMap[index] ?? null;
  }

  static decodeLockData(encodedStr: string): string {
    try {
      const encodedBuffer = Buffer.from(encodedStr, 'base64');
      const dataWithoutMac = encodedBuffer.subarray(0, -6);
      const macBytes = encodedBuffer.subarray(-6);
      const lockMac = this.getMacByByteArray(macBytes, true);
      const aesKeyString = lockMac.substring(0, 9) + lockMac.substring(10);
      const aesKey = Buffer.from(aesKeyString, 'utf8');

      if (aesKey.length !== 16) {
        throw new Error('AES key must be 16 bytes');
      }

      const decodedData = AESUtil.decode(dataWithoutMac, aesKey, aesKey);

      return decodedData.toString('utf8');
    } catch (error) {
      throw new Error(
        `Failed to decode lock data: ${(error as Error).message}`,
      );
    }
  }

  static decodePwdInfo(pwdInfo: string, timestamp: string | number): string {
    try {
      const normalizedPwdInfo = pwdInfo.replace(/ /g, '+').replace(/\s+/g, '');
      let normalizedTimestamp = String(timestamp);
      const timestampLengthDifference = 16 - normalizedTimestamp.length;

      if (timestampLengthDifference > 0) {
        normalizedTimestamp =
          normalizedTimestamp + '0'.repeat(timestampLengthDifference);
      } else if (timestampLengthDifference < 0) {
        normalizedTimestamp = normalizedTimestamp.substring(0, 16);
      }

      const pwdInfoBytes = Buffer.from(normalizedPwdInfo, 'base64');
      const keyBytes = Buffer.from(normalizedTimestamp, 'utf8');
      const decodedPwdInfo = AESUtil.decode(pwdInfoBytes, keyBytes, keyBytes);

      return decodedPwdInfo.toString('utf8');
    } catch (error) {
      throw new Error(
        `Failed to decode password information: ${(error as Error).message}`,
      );
    }
  }

  static getMacByByteArray(bytes: Buffer, isHighInFront: boolean): string {
    if (!Buffer.isBuffer(bytes) || bytes.length !== 6) {
      throw new Error('MAC address must be a 6-byte array.');
    }

    const macParts: string[] = [];

    for (let i = 0; i < 6; i++) {
      const index = isHighInFront ? i : 5 - i;
      const byte = bytes[index];
      const hexString = byte.toString(16).padStart(2, '0').toUpperCase();
      macParts.push(hexString);
    }

    return macParts.join(':');
  }
}
