import {
  applySettingsDefaults,
  SETTINGS_DEFAULTS,
} from './settings-defaults.util';

describe('applySettingsDefaults', () => {
  it('fills null room code digits and card encoder sectors', () => {
    const result = applySettingsDefaults({
      id: 1,
      infrastructureCodeDigitsForRoomSpaces: null,
      cardEncoderSectors: null,
    } as any);

    expect(result.infrastructureCodeDigitsForRoomSpaces).toBe(
      SETTINGS_DEFAULTS.infrastructureCodeDigitsForRoomSpaces,
    );
    expect(result.cardEncoderSectors).toBe(
      SETTINGS_DEFAULTS.cardEncoderSectors,
    );
  });

  it('preserves explicit values', () => {
    const result = applySettingsDefaults({
      id: 1,
      infrastructureCodeDigitsForRoomSpaces: 6,
      cardEncoderSectors: '0101010101010101',
    } as any);

    expect(result.infrastructureCodeDigitsForRoomSpaces).toBe(6);
    expect(result.cardEncoderSectors).toBe('0101010101010101');
  });

  it('treats blank card encoder sectors as default', () => {
    const result = applySettingsDefaults({
      id: 1,
      infrastructureCodeDigitsForRoomSpaces: 4,
      cardEncoderSectors: '   ',
    } as any);

    expect(result.cardEncoderSectors).toBe(
      SETTINGS_DEFAULTS.cardEncoderSectors,
    );
  });
});
