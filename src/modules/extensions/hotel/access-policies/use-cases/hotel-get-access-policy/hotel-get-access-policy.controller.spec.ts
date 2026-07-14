import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';

import { HotelGetAccessPolicyController } from './hotel-get-access-policy.controller';

describe('HotelGetAccessPolicyController', () => {
  const hotelGetAccessPolicyUseCase = {
    execute: jest.fn(),
  };

  const controller = new HotelGetAccessPolicyController(
    hotelGetAccessPolicyUseCase as any,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('merges route id with validated query dto', async () => {
    const response = {
      data: {
        id: 16,
        extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
      },
    };

    hotelGetAccessPolicyUseCase.execute.mockResolvedValue(response);

    const result = await controller.getAccessPolicyById(16, {
      includeDeleted: true,
    } as any);

    expect(hotelGetAccessPolicyUseCase.execute).toHaveBeenCalledWith({
      includeDeleted: true,
      id: 16,
    });
    expect(result).toBe(response);
  });
});
