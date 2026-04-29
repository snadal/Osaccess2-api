import {
  BadRequestException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';

import { StaffManagementGenerateUserAccessCredentialsUseCase } from './staff-management-generate-user-access-credentials.use-case';

/**
 * Unit tests for StaffManagementGenerateUserAccessCredentialsUseCase.
 *
 * Business rules:
 *  1. Requires staffUserId (BadRequestException)
 *  2. At least one credential type must be selected (UnprocessableEntityException)
 *  3. keycardUid is required when createAccessKeycardDataOnLock=true (UnprocessableEntityException)
 *  4. NotFoundException when staff user not found
 *  5. UnprocessableEntityException when user is not STAFF_MANAGEMENT
 *  6. UnprocessableEntityException when user has no access profile
 *  7. Creates new access policy when user has no ownedAccessPolicies
 *  8. Updates existing access policy when user has ownedAccessPolicies
 *  9. Falls back to create when updateAccessPolicy throws NotFoundException
 * 10. Creates credentials for each selected type
 * 11. BadRequestException and stops when a credential creation fails
 * 12. Returns accessPolicy and accessCredentials in response
 */

// ── helpers ───────────────────────────────────────────────────────────────────

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  log: jest.fn(),
} as any;

function makeAccessProfile(overrides: Partial<any> = {}): any {
  return {
    id: 5,
    buildingIds: [1],
    floorIds: [],
    spaceIds: [10],
    subSpaceIds: [],
    ...overrides,
  };
}

function makePolicy(overrides: Partial<any> = {}): any {
  return {
    id: 20,
    extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
    createdAt: new Date('2025-01-01'),
    ownerId: 1,
    validFrom: new Date('2025-01-01'),
    validTo: new Date('2026-01-01'),
    ...overrides,
  };
}

function makeCredential(
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  id = 100,
): any {
  return {
    id,
    type,
    extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
    createdAt: new Date('2025-01-01'),
  };
}

function makeStaffUser(overrides: Partial<any> = {}): any {
  return {
    id: 1,
    name: 'Staff Alice',
    email: 'alice@staff.com',
    extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
    accessProfileId: 5,
    accessProfile: makeAccessProfile(),
    ownedAccessPolicies: [],
    ...overrides,
  };
}

function makeUseCase({
  staffUser = makeStaffUser(),
  userNotFound = false,
  createdPolicy = makePolicy(),
  updatedPolicy = makePolicy({ id: 21 }),
  createAccessCredentialResults = new Map<
    ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
    any
  >(),
}: {
  staffUser?: any;
  userNotFound?: boolean;
  createdPolicy?: any;
  updatedPolicy?: any;
  createAccessCredentialResults?: Map<ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM, any>;
} = {}) {
  const getUserUseCase = {
    execute: jest.fn().mockImplementation(async () => {
      if (userNotFound) {
        throw new NotFoundException('User not found');
      }
      return { data: staffUser };
    }),
  };

  const createAccessPolicyUseCase = {
    execute: jest.fn().mockResolvedValue({ data: createdPolicy }),
  };

  const updateAccessPolicyUseCase = {
    execute: jest.fn().mockResolvedValue({ data: updatedPolicy }),
  };

  const createAccessCredentialUseCase = {
    execute: jest
      .fn()
      .mockImplementation(
        async ({ type }: { type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM }) => {
          if (createAccessCredentialResults.has(type)) {
            const result = createAccessCredentialResults.get(type);
            if (result instanceof Error) {
              throw result;
            }
            return { data: result };
          }
          return { data: makeCredential(type) };
        },
      ),
  };

  const useCase = new StaffManagementGenerateUserAccessCredentialsUseCase(
    mockLogger,
    getUserUseCase as any,
    createAccessPolicyUseCase as any,
    updateAccessPolicyUseCase as any,
    createAccessCredentialUseCase as any,
  );

  return {
    useCase,
    getUserUseCase,
    createAccessPolicyUseCase,
    updateAccessPolicyUseCase,
    createAccessCredentialUseCase,
  };
}

const BASE_DTO = { userId: 1, createMobileAccessKey: true };

// ── input validation ──────────────────────────────────────────────────────────

describe('StaffManagementGenerateUserAccessCredentialsUseCase — input validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws BadRequestException when staffUserId is missing', async () => {
    const { useCase } = makeUseCase();
    await expect(useCase.execute({} as any)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws UnprocessableEntityException when no credential type is selected', async () => {
    const { useCase } = makeUseCase();
    await expect(
      useCase.execute({
        userId: 1,
        createMobileAccessKey: false,
        createPinCode: false,
        createAccessKeycardDataOnCard: false,
        createAccessKeycardDataOnLock: false,
      }),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it('throws UnprocessableEntityException when createAccessKeycardDataOnLock=true but keycardUid missing', async () => {
    const { useCase } = makeUseCase();
    await expect(
      useCase.execute({ userId: 1, createAccessKeycardDataOnLock: true }),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it('throws UnprocessableEntityException when keycardUid is only whitespace', async () => {
    const { useCase } = makeUseCase();
    await expect(
      useCase.execute({
        userId: 1,
        createAccessKeycardDataOnLock: true,
        keycardUid: '   ',
      }),
    ).rejects.toThrow(UnprocessableEntityException);
  });
});

// ── user validation ───────────────────────────────────────────────────────────

describe('StaffManagementGenerateUserAccessCredentialsUseCase — user validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundException when user is not found', async () => {
    const { useCase } = makeUseCase({ userNotFound: true });
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(NotFoundException);
  });

  it('throws UnprocessableEntityException when user is not STAFF_MANAGEMENT', async () => {
    const nonStaff = makeStaffUser({ extension: 'HOTEL_MANAGEMENT' });
    const { useCase } = makeUseCase({ staffUser: nonStaff });
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      UnprocessableEntityException,
    );
  });

  it('throws UnprocessableEntityException when user has no access profile', async () => {
    const noProfile = makeStaffUser({
      accessProfileId: null,
      accessProfile: null,
    });
    const { useCase } = makeUseCase({ staffUser: noProfile });
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      UnprocessableEntityException,
    );
  });
});

// ── access policy creation ────────────────────────────────────────────────────

describe('StaffManagementGenerateUserAccessCredentialsUseCase — access policy creation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('creates new access policy when user has no ownedAccessPolicies', async () => {
    const user = makeStaffUser({ ownedAccessPolicies: [] });
    const { useCase, createAccessPolicyUseCase } = makeUseCase({
      staffUser: user,
    });
    await useCase.execute(BASE_DTO);
    expect(createAccessPolicyUseCase.execute).toHaveBeenCalledTimes(1);
    expect(createAccessPolicyUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        ownerId: user.id,
        createdById: user.id,
        extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
      }),
    );
  });

  it('updates existing access policy when user already has policies', async () => {
    const existingPolicy = makePolicy({ id: 20 });
    const user = makeStaffUser({ ownedAccessPolicies: [existingPolicy] });
    const { useCase, updateAccessPolicyUseCase, createAccessPolicyUseCase } =
      makeUseCase({ staffUser: user });
    await useCase.execute(BASE_DTO);
    expect(updateAccessPolicyUseCase.execute).toHaveBeenCalledTimes(1);
    expect(updateAccessPolicyUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ id: 20 }),
    );
    expect(createAccessPolicyUseCase.execute).not.toHaveBeenCalled();
  });

  it('falls back to create when updateAccessPolicy throws NotFoundException', async () => {
    const existingPolicy = makePolicy({ id: 20 });
    const user = makeStaffUser({ ownedAccessPolicies: [existingPolicy] });
    const { useCase, updateAccessPolicyUseCase, createAccessPolicyUseCase } =
      makeUseCase({ staffUser: user });
    updateAccessPolicyUseCase.execute.mockRejectedValueOnce(
      new NotFoundException('policy gone'),
    );
    await useCase.execute(BASE_DTO);
    expect(createAccessPolicyUseCase.execute).toHaveBeenCalled();
  });

  it('rethrows error when updateAccessPolicy fails with non-NotFoundException', async () => {
    const existingPolicy = makePolicy({ id: 20 });
    const user = makeStaffUser({ ownedAccessPolicies: [existingPolicy] });
    const { useCase, updateAccessPolicyUseCase } = makeUseCase({
      staffUser: user,
    });
    updateAccessPolicyUseCase.execute.mockRejectedValueOnce(
      new BadRequestException('invalid policy payload'),
    );

    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      BadRequestException,
    );
  });
});

// ── credential creation ───────────────────────────────────────────────────────

describe('StaffManagementGenerateUserAccessCredentialsUseCase — credential creation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('creates MOBILE_ACCESS_KEY credential when createMobileAccessKey=true', async () => {
    const { useCase, createAccessCredentialUseCase } = makeUseCase();
    await useCase.execute({ userId: 1, createMobileAccessKey: true });
    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY,
        extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
      }),
    );
  });

  it('creates PIN_CODE credential when createPinCode=true', async () => {
    const { useCase, createAccessCredentialUseCase } = makeUseCase();
    await useCase.execute({ userId: 1, createPinCode: true });
    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE,
      }),
    );
  });

  it('creates ACCESS_KEYCARD_DATA_ON_LOCK credential with trimmed keycardUid', async () => {
    const { useCase, createAccessCredentialUseCase } = makeUseCase();
    await useCase.execute({
      userId: 1,
      createAccessKeycardDataOnLock: true,
      keycardUid: '  ABC123  ',
    });
    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_LOCK,
        value: 'ABC123',
      }),
    );
  });

  it('creates ACCESS_KEYCARD_DATA_ON_CARD credential when createAccessKeycardDataOnCard=true', async () => {
    const { useCase, createAccessCredentialUseCase } = makeUseCase();
    await useCase.execute({ userId: 1, createAccessKeycardDataOnCard: true });
    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_CARD,
      }),
    );
  });

  it('throws BadRequestException when MOBILE_ACCESS_KEY credential creation fails', async () => {
    const results = new Map([
      [
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY,
        new Error('lock offline'),
      ],
    ]);
    const { useCase } = makeUseCase({ createAccessCredentialResults: results });
    await expect(
      useCase.execute({ userId: 1, createMobileAccessKey: true }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws BadRequestException when PIN_CODE credential creation fails', async () => {
    const results = new Map([
      [ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE, new Error('pin gen fail')],
    ]);
    const { useCase } = makeUseCase({ createAccessCredentialResults: results });
    await expect(
      useCase.execute({ userId: 1, createPinCode: true }),
    ).rejects.toThrow(BadRequestException);
  });

  it('stops execution when first selected credential type fails', async () => {
    const results = new Map([
      [
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY,
        new Error('provider timeout'),
      ],
    ]);
    const { useCase, createAccessCredentialUseCase } = makeUseCase({
      createAccessCredentialResults: results,
    });

    await expect(
      useCase.execute({
        userId: 1,
        createMobileAccessKey: true,
        createPinCode: true,
      }),
    ).rejects.toThrow(BadRequestException);

    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledTimes(1);
    expect(createAccessCredentialUseCase.execute).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY,
      }),
    );
  });
});

// ── response ──────────────────────────────────────────────────────────────────

describe('StaffManagementGenerateUserAccessCredentialsUseCase — response', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns accessPolicy and accessCredentials in response', async () => {
    const policy = makePolicy({ id: 20 });
    const { useCase } = makeUseCase({ createdPolicy: policy });
    const result = await useCase.execute({
      userId: 1,
      createMobileAccessKey: true,
    });
    expect(result.data).toHaveProperty('accessPolicy');
    expect(result.data).toHaveProperty('accessCredentials');
    expect(result.data).toHaveProperty('accessCredentialResults');
    expect(result.data.accessPolicy.id).toBe(policy.id);
  });

  it('includes all created credentials in accessCredentials list', async () => {
    const { useCase } = makeUseCase();
    const result = await useCase.execute({
      userId: 1,
      createMobileAccessKey: true,
      createPinCode: true,
    });
    expect(result.data.accessCredentials).toHaveLength(2);
  });

  it('marks success=true for each successfully created credential', async () => {
    const { useCase } = makeUseCase();
    const result = await useCase.execute({
      userId: 1,
      createMobileAccessKey: true,
    });
    expect(result.data.accessCredentialResults[0].success).toBe(true);
    expect(result.data.accessCredentialResults[0].accessCredentialType).toBe(
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY,
    );
  });
});
