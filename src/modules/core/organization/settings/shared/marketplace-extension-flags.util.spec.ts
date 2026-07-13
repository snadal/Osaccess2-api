import {
  hasMarketplaceExtensionFlagUpdates,
  stripMarketplaceExtensionFlags,
} from './marketplace-extension-flags.util';

describe('marketplace-extension-flags.util', () => {
  it('strips marketplace extension flags from update payload', () => {
    const updateData = {
      useQueues: true,
      hasHotelExtension: false,
      hasStaffExtension: true,
      infrastructureCodeDigitsForRoomSpaces: 4,
    };

    stripMarketplaceExtensionFlags(updateData);

    expect(updateData).toEqual({
      useQueues: true,
      infrastructureCodeDigitsForRoomSpaces: 4,
    });
  });

  it('detects marketplace extension flag updates', () => {
    expect(
      hasMarketplaceExtensionFlagUpdates({ hasHotelExtension: true }),
    ).toBe(true);
    expect(hasMarketplaceExtensionFlagUpdates({ useQueues: true })).toBe(false);
  });
});
