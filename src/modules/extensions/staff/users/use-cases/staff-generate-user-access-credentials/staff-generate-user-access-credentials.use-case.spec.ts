import {
  BadRequestException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { ACCESS_POLICY_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';

import { EnsureStaffUserAccessPolicyService } from '../../shared/ensure-staff-user-access-policy.service';
import { StaffGenerateUserAccessCredentialsUseCase } from './staff-generate-user-access-credentials.use-case';

/**
 * Unit tests for StaffGenerateUserAccessCredentialsUseCase.
 *
 * Business rules:
 *  1. Requires staffUserId (BadRequestException)
 *  2. At least one credential type must be selected (UnprocessableEntityException)
 *  3. keycardUid is required when createKeycardOnline=true (UnprocessableEntityException)
 *  4. NotFoundException when staff user not found
 *  5. UnprocessableEntityException when user is not STAFF
 *  6. Creates empty INDIVIDUAL policy when user has no profile and no owned policies
 *  7. Creates new access policy from profile when user has no ownedAccessPolicies
 *  8. Updates existing ACCESS_PROFILE_BASED policy when user has profile + owned policies
 *  8b. Uses existing INDIVIDUAL policy without requiring access profile
 *  9. Falls back to create when updateAccessPolicy throws NotFoundException
 * 10. Creates credentials for each selected type
 * 11. BadRequestException when every requested credential type fails; continues on partial failures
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
    extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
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
    extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
    createdAt: new Date('2025-01-01'),
  };
}

function makeStaffUser(overrides: Partial<any> = {}): any {
  return {
    id: 1,
    name: 'Staff Alice',
    email: 'alice@staff.com',
    extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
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
  tenantPreferredLanguage = 'ES',
}: {
  staffUser?: any;
  userNotFound?: boolean;
  createdPolicy?: any;
  updatedPolicy?: any;
  createAccessCredentialResults?: Map<ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM, any>;
  tenantPreferredLanguage?: string;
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

  const getAccessPolicyUseCase = {
    execute: jest.fn().mockImplementation(async ({ id }: { id: number }) => {
      const embedded = staffUser.ownedAccessPolicies?.find(
        (policy: { id: number }) => policy.id === id,
      );
      if (embedded) {
        return { data: embedded };
      }
      throw new NotFoundException(`AccessPolicy ${id} not found`);
    }),
  };

  const listAccessPolicyUseCase = {
    execute: jest.fn().mockResolvedValue({ data: [] }),
  };

  const updateAccessPolicyUseCase = {
    execute: jest.fn().mockResolvedValue({ data: updatedPolicy }),
  };

  const getAccessProfileUseCase = {
    execute: jest.fn().mockResolvedValue({
      data: staffUser.accessProfile ?? makeAccessProfile(),
    }),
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

  const getSettingsUseCase = {
    execute: jest.fn().mockResolvedValue({
      data: { preferredLanguage: tenantPreferredLanguage },
    }),
  };

  const requestContext = { currentUser: { id: staffUser.id } };

  const ensureStaffUserAccessPolicyService =
    new EnsureStaffUserAccessPolicyService(
      mockLogger,
      requestContext as any,
      createAccessPolicyUseCase as any,
      getAccessPolicyUseCase as any,
      listAccessPolicyUseCase as any,
    );

  const useCase = new StaffGenerateUserAccessCredentialsUseCase(
    mockLogger,
    getUserUseCase as any,
    ensureStaffUserAccessPolicyService,
    createAccessPolicyUseCase as any,
    updateAccessPolicyUseCase as any,
    getAccessProfileUseCase as any,
    createAccessCredentialUseCase as any,
    getSettingsUseCase as any,
  );

  return {
    useCase,
    getUserUseCase,
    createAccessPolicyUseCase,
    getAccessPolicyUseCase,
    listAccessPolicyUseCase,
    updateAccessPolicyUseCase,
    createAccessCredentialUseCase,
  };
}

const BASE_DTO = { userId: 1, createMobileKey: true };

// ── input validation ──────────────────────────────────────────────────────────

describe('StaffGenerateUserAccessCredentialsUseCase — input validation', () => {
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
        createMobileKey: false,
        createPinCodeOnline: false,
        createKeycardOffline: false,
        createKeycardOnline: false,
      }),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it('throws UnprocessableEntityException when createKeycardOnline=true but keycardUid missing', async () => {
    const { useCase } = makeUseCase();
    await expect(
      useCase.execute({ userId: 1, createKeycardOnline: true }),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it('throws UnprocessableEntityException when keycardUid is only whitespace', async () => {
    const { useCase } = makeUseCase();
    await expect(
      useCase.execute({
        userId: 1,
        createKeycardOnline: true,
        keycardUid: '   ',
      }),
    ).rejects.toThrow(UnprocessableEntityException);
  });
});

// ── user validation ───────────────────────────────────────────────────────────

describe('StaffGenerateUserAccessCredentialsUseCase — user validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundException when user is not found', async () => {
    const { useCase } = makeUseCase({ userNotFound: true });
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(NotFoundException);
  });

  it('throws UnprocessableEntityException when user is not STAFF', async () => {
    const nonStaff = makeStaffUser({ extension: 'HOTEL' });
    const { useCase } = makeUseCase({ staffUser: nonStaff });
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      UnprocessableEntityException,
    );
  });

  it('creates an empty INDIVIDUAL access policy when user has no profile and no owned policies', async () => {
    const noProfile = makeStaffUser({
      accessProfileId: null,
      accessProfile: null,
      ownedAccessPolicies: [],
    });
    const { useCase, createAccessPolicyUseCase } = makeUseCase({
      staffUser: noProfile,
    });
    await useCase.execute(BASE_DTO);
    expect(createAccessPolicyUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        ownerId: noProfile.id,
        type: ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL,
      }),
    );
  });
});

// ── access policy creation ────────────────────────────────────────────────────

describe('StaffGenerateUserAccessCredentialsUseCase — access policy creation', () => {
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
        extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
      }),
    );
  });

  it('updates existing ACCESS_PROFILE_BASED policy when user has access profile', async () => {
    const existingPolicy = makePolicy({
      id: 20,
      type: ACCESS_POLICY_ENTITY_TYPE_ENUM.ACCESS_PROFILE_BASED,
    });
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
    const existingPolicy = makePolicy({
      id: 20,
      type: ACCESS_POLICY_ENTITY_TYPE_ENUM.ACCESS_PROFILE_BASED,
    });
    const user = makeStaffUser({ ownedAccessPolicies: [existingPolicy] });
    const { useCase, updateAccessPolicyUseCase, createAccessPolicyUseCase } =
      makeUseCase({ staffUser: user });
    updateAccessPolicyUseCase.execute.mockRejectedValueOnce(
      new NotFoundException('policy gone'),
    );
    await useCase.execute(BASE_DTO);
    expect(createAccessPolicyUseCase.execute).toHaveBeenCalled();
  });

  it('uses existing INDIVIDUAL policy without syncing from access profile', async () => {
    const individualPolicy = makePolicy({
      id: 30,
      type: ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL,
      isActive: true,
    });
    const user = makeStaffUser({
      accessProfileId: null,
      accessProfile: null,
      ownedAccessPolicies: [individualPolicy],
    });
    const { useCase, updateAccessPolicyUseCase, createAccessPolicyUseCase } =
      makeUseCase({ staffUser: user });

    await useCase.execute(BASE_DTO);

    expect(updateAccessPolicyUseCase.execute).not.toHaveBeenCalled();
    expect(createAccessPolicyUseCase.execute).not.toHaveBeenCalled();
  });

  it('creates a new policy when embedded owned policy is inactive', async () => {
    const inactivePolicy = makePolicy({
      id: 57,
      isActive: false,
      type: ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL,
    });
    const user = makeStaffUser({
      accessProfileId: null,
      accessProfile: null,
      ownedAccessPolicies: [inactivePolicy],
    });
    const { useCase, createAccessPolicyUseCase } = makeUseCase({
      staffUser: user,
    });

    await useCase.execute(BASE_DTO);

    expect(createAccessPolicyUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        ownerId: user.id,
        type: ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL,
      }),
    );
  });

  it('creates a new policy when embedded policy id is not loadable', async () => {
    const stalePolicy = makePolicy({
      id: 70,
      isActive: true,
      type: ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL,
    });
    const user = makeStaffUser({
      accessProfileId: null,
      accessProfile: null,
      ownedAccessPolicies: [stalePolicy],
    });
    const { useCase, getAccessPolicyUseCase, createAccessPolicyUseCase } =
      makeUseCase({ staffUser: user });
    getAccessPolicyUseCase.execute.mockRejectedValueOnce(
      new NotFoundException('AccessPolicy 70 not found'),
    );

    await useCase.execute(BASE_DTO);

    expect(createAccessPolicyUseCase.execute).toHaveBeenCalled();
  });

  it('rethrows error when updateAccessPolicy fails with non-NotFoundException', async () => {
    const existingPolicy = makePolicy({
      id: 20,
      type: ACCESS_POLICY_ENTITY_TYPE_ENUM.ACCESS_PROFILE_BASED,
    });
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

describe('StaffGenerateUserAccessCredentialsUseCase — credential creation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('creates MOBILE_KEY credential when createMobileKey=true', async () => {
    const { useCase, createAccessCredentialUseCase } = makeUseCase();
    await useCase.execute({ userId: 1, createMobileKey: true });
    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
        extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
        emailLanguage: 'ES',
      }),
    );
  });

  it('uses tenant preferred language for credential emails when no UI selector exists', async () => {
    const { useCase, createAccessCredentialUseCase } = makeUseCase({
      tenantPreferredLanguage: 'FR',
    });
    await useCase.execute({ userId: 1, createPinCodeOnline: true });
    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        emailLanguage: 'FR',
      }),
    );
  });

  it('creates PIN_CODE_ONLINE credential when createPinCodeOnline=true', async () => {
    const { useCase, createAccessCredentialUseCase } = makeUseCase();
    await useCase.execute({ userId: 1, createPinCodeOnline: true });
    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
        email: 'alice@staff.com',
      }),
    );
  });

  it('creates KEYCARD_ONLINE credential with trimmed keycardUid', async () => {
    const { useCase, createAccessCredentialUseCase } = makeUseCase();
    await useCase.execute({
      userId: 1,
      createKeycardOnline: true,
      keycardUid: '  ABC123  ',
    });
    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE,
        value: 'ABC123',
      }),
    );
  });

  it('creates KEYCARD_OFFLINE credential when createKeycardOffline=true', async () => {
    const { useCase, createAccessCredentialUseCase } = makeUseCase();
    await useCase.execute({
      userId: 1,
      createKeycardOffline: true,
      keycardUid: '3323628346',
    });
    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
        keycardUid: '3323628346',
      }),
    );
  });

  it('throws UnprocessableEntityException when createKeycardOffline=true but keycardUid missing', async () => {
    const { useCase } = makeUseCase();
    await expect(
      useCase.execute({ userId: 1, createKeycardOffline: true }),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it('creates PIN_CODE_OFFLINE credential when createPinCodeOffline=true', async () => {
    const { useCase, createAccessCredentialUseCase } = makeUseCase();
    await useCase.execute({ userId: 1, createPinCodeOffline: true });
    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
      }),
    );
  });

  it('throws BadRequestException when MOBILE_KEY credential creation fails', async () => {
    const results = new Map([
      [
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
        new Error('lock offline'),
      ],
    ]);
    const { useCase } = makeUseCase({ createAccessCredentialResults: results });
    await expect(
      useCase.execute({ userId: 1, createMobileKey: true }),
    ).rejects.toThrow(BadRequestException);
  });

  it('creates PIN_CODE_ONLINE credential when deprecated createPinCode=true', async () => {
    const { useCase, createAccessCredentialUseCase } = makeUseCase();
    await useCase.execute({ userId: 1, createPinCode: true });
    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
      }),
    );
  });

  it('throws BadRequestException when PIN_CODE_ONLINE credential creation fails', async () => {
    const results = new Map([
      [
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
        new Error('pin gen fail'),
      ],
    ]);
    const { useCase } = makeUseCase({ createAccessCredentialResults: results });
    await expect(
      useCase.execute({ userId: 1, createPinCodeOnline: true }),
    ).rejects.toThrow(BadRequestException);
  });

  it('continues with remaining types when first selected credential type fails', async () => {
    const results = new Map([
      [
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
        new Error('provider timeout'),
      ],
    ]);
    const { useCase, createAccessCredentialUseCase } = makeUseCase({
      createAccessCredentialResults: results,
    });

    const result = await useCase.execute({
      userId: 1,
      createMobileKey: true,
      createPinCodeOnline: true,
    });

    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledTimes(2);
    expect(result.data.accessCredentialResults).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          success: false,
          accessCredentialType: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
        }),
        expect.objectContaining({
          success: true,
          accessCredentialType:
            ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
        }),
      ]),
    );
    expect(result.data.accessCredentials).toHaveLength(1);
  });
});

// ── response ──────────────────────────────────────────────────────────────────

describe('StaffGenerateUserAccessCredentialsUseCase — response', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns accessPolicy and accessCredentials in response', async () => {
    const policy = makePolicy({ id: 20, buildingIds: [1] });
    const user = makeStaffUser({
      accessProfileId: null,
      accessProfile: null,
      ownedAccessPolicies: [policy],
    });
    const { useCase } = makeUseCase({ staffUser: user, createdPolicy: policy });
    const result = await useCase.execute({
      userId: 1,
      createMobileKey: true,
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
      createMobileKey: true,
      createPinCodeOnline: true,
    });
    expect(result.data.accessCredentials).toHaveLength(2);
  });

  it('marks success=true for each successfully created credential', async () => {
    const { useCase } = makeUseCase();
    const result = await useCase.execute({
      userId: 1,
      createMobileKey: true,
    });
    expect(result.data.accessCredentialResults[0].success).toBe(true);
    expect(result.data.accessCredentialResults[0].accessCredentialType).toBe(
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
    );
  });
});
