import { EdgeOfflineSyncController } from './edge-offline-sync.controller';

describe('EdgeOfflineSyncController', () => {
  it('returns the use case payload without wrapping it', async () => {
    const payload = {
      hotelBase: { useACR: '1' },
      spaces: [],
      infrastructure: [],
      tenant: { timezoneRawOffset: 0 },
      accessByDate: {},
    };
    const execute = jest.fn().mockResolvedValue(payload);
    const controller = new EdgeOfflineSyncController({ execute } as never);

    const result = await controller.offlineSync({ dates: ['2026-10-20'] });

    expect(execute).toHaveBeenCalledWith({ dates: ['2026-10-20'] });
    expect(result).toBe(payload);
    expect(result).not.toHaveProperty('data');
  });
});
