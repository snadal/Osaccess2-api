import {
  buildHotelGuestWebAppUrl,
  buildUpkeyHotelGuestLinkUrl,
  decodeUpkeyGuestTokenOsadminTenantId,
  encodeUpkeyGuestToken,
  UPKEY_GUEST_TOKEN_MAX_OSADMIN_ID,
} from './encode-upkey-guest-token.util';

describe('encodeUpkeyGuestToken', () => {
  it('encodes OSAdmin id 10 as 00A', () => {
    expect(encodeUpkeyGuestToken(10, 'ADKV42A')).toBe('00A-ADKV42A');
  });

  it('pads id 1 to 001', () => {
    expect(encodeUpkeyGuestToken(1, 'XKV98C')).toBe('001-XKV98C');
  });

  it('encodes max id 46655 as ZZZ', () => {
    expect(
      encodeUpkeyGuestToken(UPKEY_GUEST_TOKEN_MAX_OSADMIN_ID, 'XKV98C'),
    ).toBe('ZZZ-XKV98C');
  });

  it('uppercases the tenantRef', () => {
    expect(encodeUpkeyGuestToken(36, 'CODE')).toBe('010-CODE');
  });

  it('rejects id 0 and above max', () => {
    expect(() => encodeUpkeyGuestToken(0, 'CODE')).toThrow();
    expect(() =>
      encodeUpkeyGuestToken(UPKEY_GUEST_TOKEN_MAX_OSADMIN_ID + 1, 'CODE'),
    ).toThrow();
  });

  it('rejects empty policy code', () => {
    expect(() => encodeUpkeyGuestToken(10, '  ')).toThrow();
  });
});

describe('buildUpkeyHotelGuestLinkUrl', () => {
  it('uses osaccessServiceUrl without trailing slash', () => {
    expect(
      buildUpkeyHotelGuestLinkUrl(10, 'ADKV42A', 'https://api.osaccess.cloud/'),
    ).toBe('https://api.osaccess.cloud/upkey/hotel/00A-ADKV42A');
  });

  it('falls back to api.osaccess.cloud', () => {
    expect(buildUpkeyHotelGuestLinkUrl(10, 'ADKV42A')).toBe(
      'https://api.osaccess.cloud/upkey/hotel/00A-ADKV42A',
    );
  });
});

describe('buildHotelGuestWebAppUrl', () => {
  it('uses the Upkey token on osaccessWebUrl', () => {
    expect(
      buildHotelGuestWebAppUrl('https://hotel.osaccess.cloud/', 'ADKV42A', 10),
    ).toBe('https://hotel.osaccess.cloud/reservation/00A-ADKV42A');
  });

  it('falls back to the policy code without osadminTenantId', () => {
    expect(
      buildHotelGuestWebAppUrl('https://hotel.osaccess.cloud', 'ADKV42A'),
    ).toBe('https://hotel.osaccess.cloud/reservation/ADKV42A');
  });

  it('returns undefined without osaccessWebUrl', () => {
    expect(buildHotelGuestWebAppUrl(null, 'ADKV42A', 10)).toBeUndefined();
  });
});

describe('decodeUpkeyGuestTokenOsadminTenantId', () => {
  it('decodes 00A as 10', () => {
    expect(decodeUpkeyGuestTokenOsadminTenantId('00A-ADKV42A')).toBe(10);
  });

  it('decodes 001 as 1', () => {
    expect(decodeUpkeyGuestTokenOsadminTenantId('001-XKV98C')).toBe(1);
  });

  it('returns null for an unusable token', () => {
    expect(decodeUpkeyGuestTokenOsadminTenantId('hello-world')).toBeNull();
    expect(decodeUpkeyGuestTokenOsadminTenantId('')).toBeNull();
  });
});
