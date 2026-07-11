import LockUtil from '../util/lock-util';
import PasswordManager from './password-manager';

interface DecodedLockData {
  pwdInfo: string;
  timestamp: string | number;
}

interface PwdInfoEntry {
  year: string;
  code: string;
  secretKey: string;
}

export default class LockManager {
  static generatePassword(
    lockData: string,
    type: number,
    begin: number,
    end: number,
    isExclusive: boolean,
  ): string {
    const typeName = LockUtil.getTypeByIndex(type);

    if (!typeName) {
      throw new Error(`Invalid passcode type: ${type}`);
    }

    const decodedLockData = LockUtil.decodeLockData(lockData);
    const jsonDecodedLockData = JSON.parse(decodedLockData) as DecodedLockData;

    const decodedPwdInfo = LockUtil.decodePwdInfo(
      jsonDecodedLockData.pwdInfo,
      jsonDecodedLockData.timestamp,
    );
    const jsonDecodedPwdInfo = JSON.parse(decodedPwdInfo) as PwdInfoEntry[];

    const yearToFind = new Date(begin).getFullYear().toString();
    const selectedPwdInfo = jsonDecodedPwdInfo.find(
      pwdInfo => pwdInfo.year === yearToFind,
    );

    if (!selectedPwdInfo) {
      throw new Error('No password information found for the specified year.');
    }

    const numGenerated = 1;
    const { code: ycode, secretKey: mcode } = selectedPwdInfo;

    return PasswordManager.createPwd(
      typeName,
      begin,
      end,
      ycode,
      mcode,
      isExclusive,
      numGenerated,
    );
  }
}
