import { BadRequestException } from '@nestjs/common';
import { ACCESS_POLICY_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';

import { StaffCreateUserUseCase } from './staff-create-user.use-case';

/**
 * Unit tests for StaffCreateUserUseCase.
 *
 * Business rules:
 *  1. Requires name (BadRequestException)
 *  2. Forces STAFF extension
 *  3. Always creates empty INDIVIDUAL access policy on staff create
 */

// ── helpers ───────────────────────────────────────────────────────────────────

function makeUser(overrides: Partial<any> = {}): any {
  return {
    id: 1,
    name: 'Staff User',
    extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
    accessProfileId: null,
    ...overrides,
  };
}

function makeAccessProfile(overrides: Partial<any> = {}): any {
  return {
    id: 5,
    name: 'Profile',
    buildings: [],
    floors: [],
    spaces: [],
    subSpaces: [],
    ...overrides,
  };
}

function makeRequestContext(currentUser: any = { id: 99 }) {
  return { currentUser };
}

function makeCreateUserUseCase(user: any = makeUser()) {
  return { execute: jest.fn().mockResolvedValue({ data: user }) };
}

function makeCreateAccessPolicyUseCase() {
  return { execute: jest.fn().mockResolvedValue({ data: { id: 10 } }) };
}

function makeGetAccessProfileUseCase(profile: any = makeAccessProfile()) {
  return { execute: jest.fn().mockResolvedValue({ data: profile }) };
}

function makePostSESSendEmailUseCase() {
  return { execute: jest.fn().mockResolvedValue({ status: 'ok' }) };
}

function makeSelectEmailTemplateAndSendUseCase() {
  return {
    execute: jest.fn().mockResolvedValue({
      template: {
        id: 1,
        reference: 'STAFF-SEND_PROVISIONAL_LOGIN_CREDENTIALS-ES-1',
      },
    }),
  };
}

function makePostEmailTemplateSendUseCase() {
  return { execute: jest.fn().mockResolvedValue({ body: '<html></html>' }) };
}

function makeLogger() {
  return {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn(),
  };
}

function makeGetSettingsUseCase() {
  return {
    execute: jest.fn().mockResolvedValue({
      data: { preferredLanguage: 'ENGLISH' },
    }),
  };
}

function makeUseCase(
  requestContext: any = makeRequestContext(),
  createUserUseCase = makeCreateUserUseCase(),
  createAccessPolicyUseCase = makeCreateAccessPolicyUseCase(),
  selectEmailTemplateAndSendUseCase = makeSelectEmailTemplateAndSendUseCase(),
  postEmailTemplateSendUseCase = makePostEmailTemplateSendUseCase(),
  postSESSendEmailUseCase = makePostSESSendEmailUseCase(),
  getSettingsUseCase = makeGetSettingsUseCase(),
  logger = makeLogger(),
) {
  return new StaffCreateUserUseCase(
    requestContext,
    createUserUseCase as any,
    createAccessPolicyUseCase as any,
    selectEmailTemplateAndSendUseCase as any,
    postEmailTemplateSendUseCase as any,
    postSESSendEmailUseCase as any,
    getSettingsUseCase as any,
    logger as any,
  );
}

// ── name validation ───────────────────────────────────────────────────────────

describe('StaffCreateUserUseCase — name validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws BadRequestException when name is not provided', async () => {
    const useCase = makeUseCase();
    await expect(useCase.execute({} as any)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws BadRequestException when name is empty string', async () => {
    const useCase = makeUseCase();
    await expect(useCase.execute({ name: '' } as any)).rejects.toThrow(
      BadRequestException,
    );
  });
});

// ── extension enforcement ─────────────────────────────────────────────────────

describe('StaffCreateUserUseCase — extension enforcement', () => {
  beforeEach(() => jest.clearAllMocks());

  it('forces STAFF extension when creating user', async () => {
    const createUserUseCase = makeCreateUserUseCase();
    const useCase = makeUseCase(undefined, createUserUseCase);
    await useCase.execute({ name: 'Staff User' });
    expect(createUserUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
      }),
      expect.any(Object),
    );
  });
});

// ── access policy type ────────────────────────────────────────────────────────

describe('StaffCreateUserUseCase — access policy type', () => {
  beforeEach(() => jest.clearAllMocks());

  it('always uses INDIVIDUAL type when creating staff', async () => {
    const user = makeUser({ accessProfileId: null });
    const createUserUseCase = makeCreateUserUseCase(user);
    const createAccessPolicyUseCase = makeCreateAccessPolicyUseCase();
    const useCase = makeUseCase(
      undefined,
      createUserUseCase,
      createAccessPolicyUseCase,
    );
    await useCase.execute({ name: 'Staff User' });
    expect(createAccessPolicyUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        type: ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL,
      }),
    );
  });

  it('uses INDIVIDUAL type even when user has accessProfileId', async () => {
    const user = makeUser({ accessProfileId: 5 });
    const createUserUseCase = makeCreateUserUseCase(user);
    const createAccessPolicyUseCase = makeCreateAccessPolicyUseCase();
    const useCase = makeUseCase(
      undefined,
      createUserUseCase,
      createAccessPolicyUseCase,
    );
    await useCase.execute({ name: 'Staff User' });
    expect(createAccessPolicyUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        type: ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL,
      }),
    );
  });
});

// ── access policy dates ───────────────────────────────────────────────────────

describe('StaffCreateUserUseCase — access policy dates', () => {
  beforeEach(() => jest.clearAllMocks());

  it('creates access policy with 1-year validity', async () => {
    const createAccessPolicyUseCase = makeCreateAccessPolicyUseCase();
    const useCase = makeUseCase(
      undefined,
      undefined,
      createAccessPolicyUseCase,
    );
    const before = new Date();
    await useCase.execute({ name: 'Staff User' });
    const after = new Date();

    const callArgs = createAccessPolicyUseCase.execute.mock.calls[0][0];
    expect(callArgs.validFrom).toBeInstanceOf(Date);
    expect(callArgs.validTo).toBeInstanceOf(Date);

    const oneYearMs = 365 * 24 * 60 * 60 * 1000;
    const diff = callArgs.validTo.getTime() - callArgs.validFrom.getTime();
    // Allow some tolerance (~1 second) around 1 year
    expect(diff).toBeGreaterThanOrEqual(oneYearMs - 1000);
    expect(diff).toBeLessThanOrEqual(oneYearMs + 1000);
  });
});

// ── createdById ───────────────────────────────────────────────────────────────

describe('StaffCreateUserUseCase — createdById', () => {
  beforeEach(() => jest.clearAllMocks());

  it('uses requestContext.currentUser.id as createdById', async () => {
    const requestContext = makeRequestContext({ id: 99 });
    const createAccessPolicyUseCase = makeCreateAccessPolicyUseCase();
    const useCase = makeUseCase(
      requestContext,
      undefined,
      createAccessPolicyUseCase,
    );
    await useCase.execute({ name: 'Staff User' });
    expect(createAccessPolicyUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ createdById: 99 }),
    );
  });

  it('falls back to createdUser.id when currentUser is null', async () => {
    const requestContext = makeRequestContext(null);
    const user = makeUser({ id: 42 });
    const createUserUseCase = makeCreateUserUseCase(user);
    const createAccessPolicyUseCase = makeCreateAccessPolicyUseCase();
    const useCase = makeUseCase(
      requestContext,
      createUserUseCase,
      createAccessPolicyUseCase,
    );
    await useCase.execute({ name: 'Staff User' });
    expect(createAccessPolicyUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ createdById: 42 }),
    );
  });
});

// ── extension in access policy ────────────────────────────────────────────────

describe('StaffCreateUserUseCase — access policy extension', () => {
  beforeEach(() => jest.clearAllMocks());

  it('creates access policy with STAFF extension', async () => {
    const createAccessPolicyUseCase = makeCreateAccessPolicyUseCase();
    const useCase = makeUseCase(
      undefined,
      undefined,
      createAccessPolicyUseCase,
    );
    await useCase.execute({ name: 'Staff User' });
    expect(createAccessPolicyUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
      }),
    );
  });
});

// ── OSAccess account credentials email ───────────────────────────────────────

describe('StaffCreateUserUseCase — OSAccess account email', () => {
  beforeEach(() => jest.clearAllMocks());

  it('sends welcome credentials email only when sendCredentialsEmail is true', async () => {
    const selectEmailTemplateAndSendUseCase =
      makeSelectEmailTemplateAndSendUseCase();
    const postEmailTemplateSendUseCase = makePostEmailTemplateSendUseCase();
    const useCase = makeUseCase(
      { currentUser: { id: 99 }, tenant: { name: 'Demo Hotel' } },
      makeCreateUserUseCase(),
      makeCreateAccessPolicyUseCase(),
      selectEmailTemplateAndSendUseCase,
      postEmailTemplateSendUseCase,
    );

    await useCase.execute({
      name: 'Staff User',
      email: 'staff@hotel.com',
      hasOSAccessAccount: true,
      sendCredentialsEmail: true,
    });

    expect(selectEmailTemplateAndSendUseCase.execute).toHaveBeenCalled();
    expect(postEmailTemplateSendUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'staff@hotel.com',
        content: expect.objectContaining({
          recipientEmail: 'staff@hotel.com',
          passwordApp: expect.any(String),
        }),
      }),
    );
  });

  it('uses explicit password and skips credentials email when password is provided', async () => {
    const createUserUseCase = makeCreateUserUseCase();
    const selectEmailTemplateAndSendUseCase =
      makeSelectEmailTemplateAndSendUseCase();
    const postEmailTemplateSendUseCase = makePostEmailTemplateSendUseCase();
    const useCase = makeUseCase(
      undefined,
      createUserUseCase,
      makeCreateAccessPolicyUseCase(),
      selectEmailTemplateAndSendUseCase,
      postEmailTemplateSendUseCase,
    );

    await useCase.execute({
      name: 'Staff User',
      email: 'staff@hotel.com',
      password: 'KnownPassword123!',
      hasOSAccessAccount: true,
      sendCredentialsEmail: true,
    });

    expect(createUserUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ password: 'KnownPassword123!' }),
      { passwordAlreadyHashed: false },
    );
    expect(selectEmailTemplateAndSendUseCase.execute).not.toHaveBeenCalled();
    expect(postEmailTemplateSendUseCase.execute).not.toHaveBeenCalled();
  });

  it('does not send credentials email by default', async () => {
    const selectEmailTemplateAndSendUseCase =
      makeSelectEmailTemplateAndSendUseCase();
    const postEmailTemplateSendUseCase = makePostEmailTemplateSendUseCase();
    const useCase = makeUseCase(
      { currentUser: { id: 99 }, tenant: { name: 'Demo Hotel' } },
      makeCreateUserUseCase(),
      makeCreateAccessPolicyUseCase(),
      selectEmailTemplateAndSendUseCase,
      postEmailTemplateSendUseCase,
    );

    await useCase.execute({
      name: 'Staff User',
      email: 'staff@hotel.com',
      hasOSAccessAccount: true,
    });

    expect(selectEmailTemplateAndSendUseCase.execute).not.toHaveBeenCalled();
    expect(postEmailTemplateSendUseCase.execute).not.toHaveBeenCalled();
  });

  it('throws BadRequestException when hasOSAccessAccount is true without email', async () => {
    const useCase = makeUseCase();
    await expect(
      useCase.execute({ name: 'Staff User', hasOSAccessAccount: true }),
    ).rejects.toThrow(BadRequestException);
  });
});

// ── fromMigration (OSA1 bcrypt hash) ──────────────────────────────────────────

describe('StaffCreateUserUseCase — fromMigration', () => {
  const osa1Hash =
    '$2a$10$qvN3RZH/vJQXgy579V0BPOVoNgZnA06OonatPprV0AKhr4rNQ.lIC';

  beforeEach(() => jest.clearAllMocks());

  it('persists OSA1 bcrypt hash without re-hashing and skips email', async () => {
    const createUserUseCase = makeCreateUserUseCase();
    const selectEmailTemplateAndSendUseCase =
      makeSelectEmailTemplateAndSendUseCase();
    const postEmailTemplateSendUseCase = makePostEmailTemplateSendUseCase();
    const useCase = makeUseCase(
      undefined,
      createUserUseCase,
      makeCreateAccessPolicyUseCase(),
      selectEmailTemplateAndSendUseCase,
      postEmailTemplateSendUseCase,
    );

    await useCase.execute({
      name: 'Migrated User',
      email: 'staff@hotel.com',
      password: osa1Hash,
      fromMigration: true,
      sendCredentialsEmail: true,
    });

    expect(createUserUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        password: osa1Hash,
        hasOSAccessAccount: true,
        email: 'staff@hotel.com',
      }),
      { passwordAlreadyHashed: true },
    );
    expect(selectEmailTemplateAndSendUseCase.execute).not.toHaveBeenCalled();
    expect(postEmailTemplateSendUseCase.execute).not.toHaveBeenCalled();
  });

  it('rejects fromMigration without bcrypt password', async () => {
    const useCase = makeUseCase();
    await expect(
      useCase.execute({
        name: 'Migrated User',
        email: 'staff@hotel.com',
        fromMigration: true,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects fromMigration with plaintext password', async () => {
    const useCase = makeUseCase();
    await expect(
      useCase.execute({
        name: 'Migrated User',
        email: 'staff@hotel.com',
        password: 'PlainText123!',
        fromMigration: true,
      }),
    ).rejects.toThrow(BadRequestException);
  });
});

// ── response ──────────────────────────────────────────────────────────────────

describe('StaffCreateUserUseCase — response', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns the created user with the auto-created access policy', async () => {
    const user = makeUser({ id: 1, name: 'Staff User' });
    const policy = { id: 10, ownerId: 1, isActive: true };
    const createUserUseCase = makeCreateUserUseCase(user);
    const createAccessPolicyUseCase = {
      execute: jest.fn().mockResolvedValue({ data: policy }),
    };
    const useCase = makeUseCase(
      undefined,
      createUserUseCase,
      createAccessPolicyUseCase,
    );
    const result = await useCase.execute({ name: 'Staff User' });
    expect(result).toEqual({
      data: { ...user, ownedAccessPolicies: [policy] },
    });
  });
});
