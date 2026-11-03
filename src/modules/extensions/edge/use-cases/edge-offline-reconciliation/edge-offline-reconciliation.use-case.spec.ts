import {
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';

import {
  EdgeOfflineReconciliationUseCase,
  isEdgeCodeUniqueViolation,
} from './edge-offline-reconciliation.use-case';

function buildUseCase(options?: {
  existingPolicy?: { id: number } | null;
  existingKey?: { id: number } | null;
  rooms?: Array<{ id: number; type: string; code: number; name: string }>;
}) {
  const generate = jest.fn().mockResolvedValue({});
  const findByCardUid = jest
    .fn()
    .mockResolvedValue(options?.existingKey ?? null);
  const policyFindOne = jest
    .fn()
    .mockResolvedValue(options?.existingPolicy ?? null);
  const spaceFind = jest
    .fn()
    .mockResolvedValue(
      options?.rooms ?? [{ id: 10, type: 'ROOM', code: 101, name: 'Room 101' }],
    );
  const getRepository = jest.fn(async (entity: { name?: string }) => {
    if (entity.name === 'AccessPolicy') {
      return { findOne: policyFindOne };
    }
    return { find: spaceFind };
  });

  const useCase = new EdgeOfflineReconciliationUseCase(
    { getRepository } as never,
    {
      currentUser: { id: 7 },
      tenant: { timeZone: 'UTC' },
    } as never,
    { execute: generate } as never,
    { findByCardUid } as never,
    { warn: jest.fn() } as never,
  );

  return { useCase, generate, findByCardUid };
}

describe('EdgeOfflineReconciliationUseCase', () => {
  it('records a card stay with the physical uid and skips a card that has no uid', async () => {
    const { useCase, generate } = buildUseCase();

    const result = await useCase.execute({
      cardEvents: [
        {
          roomCode: '101',
          date: '2026-10-20',
          recordedAt: '2026-10-19T13:25:00.000Z',
        },
        {
          roomCode: '101',
          date: '2026-10-20',
          recordedAt: '2026-10-19T13:26:00.000Z',
          uid: '04C6910AC41D90',
        },
      ],
    });

    expect(result).toEqual({
      ok: true,
      processed: { passcodeEvents: 0, cardEvents: 1 },
    });
    expect(generate).toHaveBeenCalledTimes(1);
    expect(generate).toHaveBeenCalledWith(
      expect.objectContaining({
        userCreatorId: 7,
        spaceIds: [10],
        code: 'edge:card:101:2026-10-20:2026-10-19T13:26:00.000Z',
        accessCredentialTypes: ['KEYCARD_OFFLINE'],
        keycardUid: '04C6910AC41D90',
        recordedCardUid: '04C6910AC41D90',
        precomputedUpsm: expect.stringContaining('edge-recorded-offline'),
        skipBlacklistAssert: true,
      }),
    );
  });

  it('records a passcode stay without minting a new PIN', async () => {
    const { useCase, generate } = buildUseCase();

    const result = await useCase.execute({
      passcodeEvents: [
        {
          roomCode: '101',
          date: '2026-10-20',
          recordedAt: '2026-10-19T13:22:00.000Z',
        },
      ],
    });

    expect(result.processed.passcodeEvents).toBe(1);
    expect(generate).toHaveBeenCalledWith(
      expect.objectContaining({
        code: 'edge:passcode:101:2026-10-20:2026-10-19T13:22:00.000Z',
        accessCredentialTypes: [],
      }),
    );
  });

  it('does not count an event that was already applied', async () => {
    const { useCase, generate } = buildUseCase({
      existingPolicy: { id: 1 },
    });

    const result = await useCase.execute({
      passcodeEvents: [
        {
          roomCode: '101',
          date: '2026-10-20',
          recordedAt: '2026-10-19T13:22:00.000Z',
        },
      ],
    });

    expect(result.processed.passcodeEvents).toBe(0);
    expect(generate).not.toHaveBeenCalled();
  });

  it('does not count a card whose uid is already stored', async () => {
    const { useCase, generate } = buildUseCase({ existingKey: { id: 4 } });

    const result = await useCase.execute({
      cardEvents: [
        {
          roomCode: '101',
          date: '2026-10-20',
          recordedAt: '2026-10-19T13:26:00.000Z',
          uid: '04C6910AC41D90',
        },
      ],
    });

    expect(result.processed.cardEvents).toBe(0);
    expect(generate).not.toHaveBeenCalled();
  });

  it('treats a concurrent insert of the same edge code as already applied', async () => {
    const violation = {
      driverError: {
        code: '23505',
        constraint: 'UQ_access_policies_edge_code',
      },
    };
    expect(isEdgeCodeUniqueViolation(violation)).toBe(true);
    expect(isEdgeCodeUniqueViolation(new Error('other'))).toBe(false);

    const { useCase, generate } = buildUseCase();
    generate.mockRejectedValueOnce(violation);

    const result = await useCase.execute({
      passcodeEvents: [
        {
          roomCode: '101',
          date: '2026-10-20',
          recordedAt: '2026-10-19T13:22:00.000Z',
        },
        {
          roomCode: '101',
          date: '2026-10-20',
          recordedAt: '2026-10-19T13:23:00.000Z',
        },
      ],
    });

    expect(result.processed.passcodeEvents).toBe(1);
    expect(generate).toHaveBeenCalledTimes(2);
  });

  it('does not swallow a unique violation on another constraint', async () => {
    const { useCase, generate } = buildUseCase();
    const violation = {
      driverError: { code: '23505', constraint: 'other_constraint' },
    };
    generate.mockRejectedValueOnce(violation);

    await expect(
      useCase.execute({
        passcodeEvents: [
          {
            roomCode: '101',
            date: '2026-10-20',
            recordedAt: '2026-10-19T13:22:00.000Z',
          },
        ],
      }),
    ).rejects.toBe(violation);
    expect(generate).toHaveBeenCalledTimes(1);
  });

  it('stops the batch when the room does not exist', async () => {
    const { useCase, generate } = buildUseCase({ rooms: [] });

    await expect(
      useCase.execute({
        passcodeEvents: [
          {
            roomCode: '999',
            date: '2026-10-20',
            recordedAt: '2026-10-19T13:22:00.000Z',
          },
          {
            roomCode: '101',
            date: '2026-10-20',
            recordedAt: '2026-10-19T13:23:00.000Z',
          },
        ],
      }),
    ).rejects.toBeInstanceOf(UnprocessableEntityException);
    expect(generate).not.toHaveBeenCalled();
  });

  it('requires an authenticated user', async () => {
    const useCase = new EdgeOfflineReconciliationUseCase(
      { getRepository: jest.fn() } as never,
      { currentUser: undefined, tenant: { timeZone: 'UTC' } } as never,
      { execute: jest.fn() } as never,
      { findByCardUid: jest.fn() } as never,
      { warn: jest.fn() } as never,
    );

    await expect(useCase.execute({})).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
