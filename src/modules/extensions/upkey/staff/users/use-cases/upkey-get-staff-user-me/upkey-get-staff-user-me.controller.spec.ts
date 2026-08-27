import { UpkeyGetStaffUserMeController } from './upkey-get-staff-user-me.controller';

describe('UpkeyGetStaffUserMeController', () => {
  const upkeyGetStaffUserMeUseCase = {
    execute: jest.fn(),
  };

  const controller = new UpkeyGetStaffUserMeController(
    upkeyGetStaffUserMeUseCase as any,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('passes authenticated user id to the use case', async () => {
    const response = { data: { user: { id: 4 }, keys: [] } };
    upkeyGetStaffUserMeUseCase.execute.mockResolvedValue(response);

    const result = await controller.upkeyGetStaffUserMe({
      user: { id: 4 },
    });

    expect(upkeyGetStaffUserMeUseCase.execute).toHaveBeenCalledWith({
      userId: 4,
    });
    expect(result).toBe(response);
  });
});
