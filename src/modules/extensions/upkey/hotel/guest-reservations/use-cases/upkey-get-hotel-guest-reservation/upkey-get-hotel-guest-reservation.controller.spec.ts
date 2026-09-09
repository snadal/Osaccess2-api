import { UpkeyGetHotelGuestReservationController } from './upkey-get-hotel-guest-reservation.controller';

describe('UpkeyGetHotelGuestReservationController', () => {
  const upkeyGetHotelGuestReservationUseCase = {
    execute: jest.fn(),
  };

  const controller = new UpkeyGetHotelGuestReservationController(
    upkeyGetHotelGuestReservationUseCase as any,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('passes reservation code to the use case', async () => {
    const response = { data: { user: { id: 8 }, keys: [] } };
    upkeyGetHotelGuestReservationUseCase.execute.mockResolvedValue(response);

    const result = await controller.upkeyGetHotelGuestReservation('AB3X9K');

    expect(upkeyGetHotelGuestReservationUseCase.execute).toHaveBeenCalledWith({
      code: 'AB3X9K',
    });
    expect(result).toBe(response);
  });
});
