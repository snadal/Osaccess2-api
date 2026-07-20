import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockSynchronizeLockUseCase } from './omnilock-synchronize-lock.use-case';

describe('OmnilockSynchronizeLockUseCase', () => {
  it('calls Omnilock PUT lock/synchronize with records JSON-stringified', async () => {
    const execute = jest.fn().mockResolvedValue({
      data: {
        errcode: 0,
        errmsg: 'none error message',
        description: 'Success, none error message received',
      },
    });
    const useCase = new OmnilockSynchronizeLockUseCase({ execute } as any);

    const records = [
      {
        accessoryElectricQuantity: 0,
        deleteDate: 0,
        electricQuantity: 100,
        keyId: 0,
        operateDate: 1750605115000,
        password: '480963906',
        recordId: 0,
        recordType: 17,
        uid: 0,
      },
    ];

    const result = await useCase.execute({
      clientId: 'client',
      token: 'token',
      ID: 8307979,
      records,
    });

    expect(execute).toHaveBeenCalledWith({
      method: OmnilockHttpMethodEnum.PUT,
      pathUrl: 'lock/synchronize',
      body: {
        ID: 8307979,
        records: JSON.stringify(records),
      },
      omnilockClientId: 'client',
      accessToken: 'token',
    });
    expect(result.data.errcode).toBe(0);
  });
});
