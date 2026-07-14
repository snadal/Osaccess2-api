import LockManager from './passcode-offline-raw/controller/lock-manager';
import PasswordManager from './passcode-offline-raw/controller/password-manager';
import LockUtil from './passcode-offline-raw/util/lock-util';
import {
  generateScienerTTLockOfflinePasscode,
  ScienerTTLockOfflinePasscodeType,
} from './scienet-tt-lock-offline-passcode.lib';

/**
 * Sciener PasswordManager uses process-local Date parts (getHours, getMonth, …).
 * Golden values and hardware fixtures were captured with TZ=Europe/Madrid.
 */
beforeAll(() => {
  process.env.TZ = 'Europe/Madrid';
});

const LOCK_DATA =
  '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';

const BEGIN = 1742428800000; // 2025-03-20 00:00:00 UTC
const END = 1742601600000; // 2025-03-22 00:00:00 UTC

/** Hardware-verified lock #1 — PERIOD PIN 2120375 */
const HARDWARE_LOCK_DATA =
  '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';
const HARDWARE_BEGIN = 1784023200000; // 2026-07-14T10:00:00.000Z = 12:00 Europe/Madrid
const HARDWARE_END = 1784109600000; // 2026-07-15T10:00:00.000Z = 12:00 Europe/Madrid

/** Hardware-verified lock #2 — PERIOD PIN 4810229 */
const HARDWARE_LOCK_DATA_2 =
  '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';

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

  describe('hardware-verified PERIOD passcodes', () => {
    it('generates PIN 2120375 for hardware lock #1', () => {
      const password = generateScienerTTLockOfflinePasscode(
        HARDWARE_LOCK_DATA,
        ScienerTTLockOfflinePasscodeType.PERIOD,
        HARDWARE_BEGIN,
        HARDWARE_END,
        false,
      );

      expect(password).toBe('2120375');
    });

    it('generates PIN 4810229 for hardware lock #2', () => {
      const password = generateScienerTTLockOfflinePasscode(
        HARDWARE_LOCK_DATA_2,
        ScienerTTLockOfflinePasscodeType.PERIOD,
        HARDWARE_BEGIN,
        HARDWARE_END,
        false,
      );

      expect(password).toBe('4810229');
    });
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
  it('calculates begin hours from a timestamp using process-local date parts', () => {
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
