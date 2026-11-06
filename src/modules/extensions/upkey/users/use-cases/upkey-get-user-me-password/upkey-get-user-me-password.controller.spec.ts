import { UpkeyGetUserMePasswordController } from './upkey-get-user-me-password.controller';

describe('UpkeyGetUserMePasswordController', () => {
  const upkeyGetUserMePasswordUseCase = {
    execute: jest.fn(),
  };

  const controller = new UpkeyGetUserMePasswordController(
    upkeyGetUserMePasswordUseCase as any,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('passes the authenticated user id to the use case', async () => {
    const response = {
      data: { password: 'e10adc3949ba59abbe56e057f20f883e' },
    };
    upkeyGetUserMePasswordUseCase.execute.mockResolvedValue(response);

    const result = await controller.upkeyGetUserMePassword({
      user: { id: 4 },
    });

    expect(upkeyGetUserMePasswordUseCase.execute).toHaveBeenCalledWith({
      userId: 4,
    });
    expect(result).toBe(response);
  });
});
