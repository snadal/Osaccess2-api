import LockManager from './passcode-offline-raw/controller/lock-manager';
import PasswordManager from './passcode-offline-raw/controller/password-manager';
import LockUtil from './passcode-offline-raw/util/lock-util';
import {
  generateScienerTTLockOfflinePasscode,
  ScienerTTLockOfflinePasscodeType,
} from './scienet-tt-lock-offline-passcode.lib';

const LOCK_DATA =
  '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';

const BEGIN = 1742428800000; // 2025-03-20 00:00:00 UTC
const END = 1742601600000; // 2025-03-22 00:00:00 UTC

describe('generateScienerTTLockOfflinePasscode', () => {
  it('generates the same offline passcode as the original App.js example (PERIOD)', () => {
    const password = generateScienerTTLockOfflinePasscode(
      LOCK_DATA,
      ScienerTTLockOfflinePasscodeType.PERIOD,
      BEGIN,
      END,
      false,
    );

    expect(password).toBe('3133859');
  });

  it('accepts numeric type index the same as the enum', () => {
    const fromEnum = generateScienerTTLockOfflinePasscode(
      LOCK_DATA,
      ScienerTTLockOfflinePasscodeType.PERIOD,
      BEGIN,
      END,
    );
    const fromNumber = generateScienerTTLockOfflinePasscode(
      LOCK_DATA,
      3,
      BEGIN,
      END,
    );

    expect(fromNumber).toBe(fromEnum);
  });

  it('returns the same passcode when called twice with identical inputs', () => {
    const first = generateScienerTTLockOfflinePasscode(
      LOCK_DATA,
      ScienerTTLockOfflinePasscodeType.ONCE,
      BEGIN,
      END,
    );
    const second = generateScienerTTLockOfflinePasscode(
      LOCK_DATA,
      ScienerTTLockOfflinePasscodeType.ONCE,
      BEGIN,
      END,
    );

    expect(first).toBe(second);
    expect(first).toBe('06523951');
  });

  it('produces a different passcode when isExclusive is true', () => {
    const standard = generateScienerTTLockOfflinePasscode(
      LOCK_DATA,
      ScienerTTLockOfflinePasscodeType.PERIOD,
      BEGIN,
      END,
      false,
    );
    const exclusive = generateScienerTTLockOfflinePasscode(
      LOCK_DATA,
      ScienerTTLockOfflinePasscodeType.PERIOD,
      BEGIN,
      END,
      true,
    );

    expect(exclusive).not.toBe(standard);
    expect(exclusive).toBe('9009659');
  });

  it.each([
    [ScienerTTLockOfflinePasscodeType.ONCE, '06523951'],
    [ScienerTTLockOfflinePasscodeType.PERMANENT, '49255369'],
    [ScienerTTLockOfflinePasscodeType.PERIOD, '3133859'],
    [ScienerTTLockOfflinePasscodeType.DELETE, '95353657'],
    [ScienerTTLockOfflinePasscodeType.WEEKENDREP, '436689363'],
    [ScienerTTLockOfflinePasscodeType.WORKDAYREP, '288237966'],
    [ScienerTTLockOfflinePasscodeType.MONDAYREP, '938823001'],
    [ScienerTTLockOfflinePasscodeType.TUESDAYREP, '320651486'],
    [ScienerTTLockOfflinePasscodeType.WEDNESDAYREP, '155734244'],
    [ScienerTTLockOfflinePasscodeType.THURSDAYREP, '110271160'],
    [ScienerTTLockOfflinePasscodeType.FRIDAYREP, '145780868'],
    [ScienerTTLockOfflinePasscodeType.SATURDAYREP, '080106786'],
    [ScienerTTLockOfflinePasscodeType.SUNDAYREP, '535713363'],
  ])('generates expected passcode for type %i', (type, expectedPassword) => {
    const password = generateScienerTTLockOfflinePasscode(
      LOCK_DATA,
      type,
      BEGIN,
      END,
    );

    expect(password).toBe(expectedPassword);
    expect(password.length).toBeGreaterThan(0);
  });

  it('throws when lockData is invalid', () => {
    expect(() =>
      generateScienerTTLockOfflinePasscode(
        'invalid-lock-data',
        ScienerTTLockOfflinePasscodeType.PERIOD,
        BEGIN,
        END,
      ),
    ).toThrow(/Failed to decode lock data/);
  });

  it('throws when passcode type index is invalid', () => {
    expect(() =>
      generateScienerTTLockOfflinePasscode(LOCK_DATA, 99, BEGIN, END),
    ).toThrow('Invalid passcode type: 99');
  });

  it('throws when pwdInfo has no entry for the begin year', () => {
    const beginYear2000 = 946684800000; // 2000-01-01
    const endYear2000 = 946771200000; // 2000-01-02

    expect(() =>
      generateScienerTTLockOfflinePasscode(
        LOCK_DATA,
        ScienerTTLockOfflinePasscodeType.PERIOD,
        beginYear2000,
        endYear2000,
      ),
    ).toThrow('No password information found for the specified year.');
  });

  it('throws for DAILYREP because it is not implemented in PasswordManager', () => {
    expect(() =>
      generateScienerTTLockOfflinePasscode(
        LOCK_DATA,
        ScienerTTLockOfflinePasscodeType.DAILYREP,
        BEGIN,
        END,
      ),
    ).toThrow('Invalid time value.');
  });
});

describe('LockManager', () => {
  it('delegates to the public helper with the same result', () => {
    const fromHelper = generateScienerTTLockOfflinePasscode(
      LOCK_DATA,
      ScienerTTLockOfflinePasscodeType.DELETE,
      BEGIN,
      END,
    );
    const fromManager = LockManager.generatePassword(
      LOCK_DATA,
      ScienerTTLockOfflinePasscodeType.DELETE,
      BEGIN,
      END,
      false,
    );

    expect(fromManager).toBe(fromHelper);
    expect(fromManager).toBe('95353657');
  });
});

describe('LockUtil', () => {
  it('maps known type indexes to their string names', () => {
    expect(LockUtil.getTypeByIndex(1)).toBe('ONCE');
    expect(LockUtil.getTypeByIndex(3)).toBe('PERIOD');
    expect(LockUtil.getTypeByIndex(14)).toBe('SUNDAYREP');
  });

  it('returns null for unknown type indexes', () => {
    expect(LockUtil.getTypeByIndex(0)).toBeNull();
    expect(LockUtil.getTypeByIndex(15)).toBeNull();
    expect(LockUtil.getTypeByIndex(-1)).toBeNull();
  });

  it('formats MAC bytes in high-in-front order', () => {
    const mac = LockUtil.getMacByByteArray(
      Buffer.from([0xaa, 0xbb, 0xcc, 0xdd, 0xee, 0xff]),
      true,
    );

    expect(mac).toBe('AA:BB:CC:DD:EE:FF');
  });

  it('formats MAC bytes in reverse order when isHighInFront is false', () => {
    const mac = LockUtil.getMacByByteArray(
      Buffer.from([0xaa, 0xbb, 0xcc, 0xdd, 0xee, 0xff]),
      false,
    );

    expect(mac).toBe('FF:EE:DD:CC:BB:AA');
  });

  it('throws when MAC buffer length is not 6 bytes', () => {
    expect(() =>
      LockUtil.getMacByByteArray(Buffer.from([0x01, 0x02, 0x03]), true),
    ).toThrow('MAC address must be a 6-byte array.');
  });

  it('decodes lockData into JSON with pwdInfo and timestamp', () => {
    const decoded = LockUtil.decodeLockData(LOCK_DATA);
    const parsed = JSON.parse(decoded) as {
      pwdInfo: string;
      timestamp: string | number;
    };

    expect(parsed.pwdInfo).toEqual(expect.any(String));
    expect(parsed.timestamp).toBeDefined();
    expect(String(parsed.timestamp).length).toBeGreaterThan(0);
  });

  it('decodes pwdInfo using the lock timestamp as AES key', () => {
    const decodedLockData = JSON.parse(LockUtil.decodeLockData(LOCK_DATA)) as {
      pwdInfo: string;
      timestamp: string | number;
    };

    const decodedPwdInfo = LockUtil.decodePwdInfo(
      decodedLockData.pwdInfo,
      decodedLockData.timestamp,
    );
    const pwdInfoEntries = JSON.parse(decodedPwdInfo) as Array<{
      year: string;
    }>;

    expect(Array.isArray(pwdInfoEntries)).toBe(true);
    expect(pwdInfoEntries.length).toBeGreaterThan(0);
    expect(pwdInfoEntries.some(entry => entry.year === '2025')).toBe(true);
  });
});

describe('PasswordManager', () => {
  it('calculates begin hours from a timestamp using local date parts', () => {
    const date = new Date(BEGIN);
    const expected =
      (date.getMonth() * 31 + date.getDate() - 1) * 24 + date.getHours();

    expect(PasswordManager.generateBeginHours(BEGIN)).toBe(expected);
  });

  it('adds ycode to encoded begin hours', () => {
    expect(PasswordManager.encodeBegin(100, '23')).toBe(123);
  });

  it('calculates hours between begin and end timestamps', () => {
    expect(PasswordManager.getHoursBetween(BEGIN, END)).toBe(48);
  });

  it('uses 48 hours as PERIOD time value for aligned midnight boundaries', () => {
    expect(PasswordManager.getPeriodTimeVal(BEGIN, END)).toBe(48);
  });

  it('returns fixed time value for DELETE type', () => {
    expect(PasswordManager.getTimeVal('DELETE', BEGIN, END, 1)).toBe(777);
  });

  it('returns checksum 1 when sum mod 10 is 0 and passcode is not exclusive', () => {
    expect(PasswordManager.getCheckSum('1111111111', false)).toBe(1);
  });

  it('returns checksum 0 when passcode is exclusive', () => {
    expect(PasswordManager.getCheckSum('12345', true)).toBe(0);
  });

  it('builds a passcode through the full encryption pipeline', () => {
    const password = PasswordManager.createPwd(
      'ONCE',
      BEGIN,
      END,
      '100',
      '0123456789',
      false,
      1,
    );

    expect(password).toEqual(expect.any(String));
    expect(password.length).toBeGreaterThan(0);
  });
});
