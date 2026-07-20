import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockListLockHistoryUseCase } from './omnilock-list-lock-history.use-case';

describe('OmnilockListLockHistoryUseCase', () => {
  it('calls Omnilock GET lock/history with ID and optional pagination', async () => {
    const execute = jest.fn().mockResolvedValue({
      data: {
        total: 1,
        pages: 1,
        pageNo: 1,
        pageSize: 20,
        list: [
          {
            lockId: 8307979,
            recordType: 7,
            success: 1,
            keyboardPwd: '1782642454',
            username: '1782642454',
            serverDate: 1784110893093,
            lockDate: 1784110888000,
          },
        ],
      },
    });
    const useCase = new OmnilockListLockHistoryUseCase({ execute } as any);

    const result = await useCase.execute({
      clientId: 'client',
      token: 'token',
      ID: 8307979,
      pageNo: 1,
      pageSize: 20,
    });

    expect(execute).toHaveBeenCalledWith({
      method: OmnilockHttpMethodEnum.GET,
      pathUrl: 'lock/history',
      queryParams: { ID: 8307979, pageNo: 1, pageSize: 20 },
      omnilockClientId: 'client',
      accessToken: 'token',
    });
    expect(result.data.list?.[0]?.recordType).toBe(7);
  });

  it('omits pageNo and pageSize when not provided', async () => {
    const execute = jest.fn().mockResolvedValue({ data: { list: [] } });
    const useCase = new OmnilockListLockHistoryUseCase({ execute } as any);

    await useCase.execute({ ID: 8307979 });

    expect(execute).toHaveBeenCalledWith(
      expect.objectContaining({
        queryParams: { ID: 8307979 },
      }),
    );
  });
});
