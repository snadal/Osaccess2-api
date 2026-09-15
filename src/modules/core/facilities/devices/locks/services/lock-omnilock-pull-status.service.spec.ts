import { BadRequestException } from '@nestjs/common';

import { LockOmnilockPullStatusService } from './lock-omnilock-pull-status.service';

describe('LockOmnilockPullStatusService missing lock', () => {
  const mockLogger = {
    debug: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
  } as any;

  const repositoryService = {
    getRepository: jest.fn(),
  };

  const omnilockGetCredentialsUseCase = {
    execute: jest.fn(),
  };

  const omnilockListGatewaysByLockUseCase = {
    execute: jest.fn(),
  };

  const omnilockGetLockDetailUseCase = {
    execute: jest.fn(),
  };

  const deleteLockUseCase = {
    execute: jest.fn().mockResolvedValue({
      data: { message: 'Lock deleted successfully' },
    }),
  };

  function makeService() {
    return new LockOmnilockPullStatusService(
      mockLogger,
      repositoryService as any,
      omnilockGetCredentialsUseCase as any,
      omnilockListGatewaysByLockUseCase as any,
      omnilockGetLockDetailUseCase as any,
      deleteLockUseCase as any,
    );
  }

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('soft-deletes local lock when Omnilock detail says lock is missing', async () => {
    const service = makeService();
    const lock = {
      id: 4,
      externalId: '8313819',
      isActive: true,
    } as any;

    omnilockGetLockDetailUseCase.execute.mockRejectedValue(
      new BadRequestException('Invalid lock id'),
    );

    const result = await service.pullStatusDetailed(lock, {
      omnilockClientId: 'c',
      omnilockMasterAccessToken: 't',
    });

    expect(result.outcome).toBe('removedBecauseMissingInOmnilock');
    expect(deleteLockUseCase.execute).toHaveBeenCalledWith({ id: 4 });
    expect(omnilockListGatewaysByLockUseCase.execute).not.toHaveBeenCalled();
  });

  it('does not delete on auth-style detail errors', async () => {
    const service = makeService();
    const lock = {
      id: 4,
      externalId: '8313819',
      isActive: true,
    } as any;

    omnilockGetLockDetailUseCase.execute.mockRejectedValue(
      new BadRequestException('token does not exist'),
    );
    omnilockListGatewaysByLockUseCase.execute.mockResolvedValue({
      data: { list: [] },
    });
    const update = jest.fn();
    repositoryService.getRepository.mockResolvedValue({ update });

    const result = await service.pullStatusDetailed(lock, {
      omnilockClientId: 'c',
      omnilockMasterAccessToken: 't',
    });

    expect(result.outcome).toBe('updated');
    expect(deleteLockUseCase.execute).not.toHaveBeenCalled();
  });
});
