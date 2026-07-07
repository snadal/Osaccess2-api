const TEST_JWT_SECRET = 'e2e-upkey-jwt-secret';
const TEST_UPKEY_API_KEY = 'e2e-upkey-integration-api-key';
const TEST_USER_API_KEY = 'e2e-user-api-key';
const TEST_TENANT_ID = 'e2e-tenant';

jest.mock('src/config', () => ({
  JWT_SECRET: TEST_JWT_SECRET,
  UPKEY_INTEGRATION_API_KEY: TEST_UPKEY_API_KEY,
  authCookieName: 'osaccess_auth',
}));

import {
  Controller,
  Get,
  type INestApplication,
  Version,
  VersioningType,
} from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { PassportModule } from '@nestjs/passport';
import { Test, type TestingModule } from '@nestjs/testing';
import { sign } from 'jsonwebtoken';
import { UpkeyAuth } from 'src/shared/auth/decorators';
import {
  ApiKeyAuthGuard,
  ApiKeyOrJwtGuard,
  JwtAuthGuard,
  RolesGuard,
  UpkeyAuthGuard,
} from 'src/shared/auth/guards';
import { TokenRevocationService } from 'src/shared/auth/services/token-revocation.service';
import { ApiKeyStrategy } from 'src/shared/auth/strategies/api-key.strategy';
import { JwtStrategy } from 'src/shared/auth/strategies/jwt.strategy';
import request from 'supertest';

@Controller()
class UpkeyAuthE2eProbeController {
  @UpkeyAuth()
  @Version('1')
  @Get('extensions/upkey/_e2e-probe')
  probe(): { ok: true } {
    return { ok: true };
  }
}

function signTestUserJwt(role = 'admin'): string {
  return sign(
    {
      id: 1,
      name: 'Upkey E2E',
      email: 'upkey-e2e@test.local',
      role,
    },
    TEST_JWT_SECRET,
    { expiresIn: '1h' },
  );
}

describe('Upkey auth (e2e)', () => {
  let app: INestApplication;
  let userJwt: string;

  beforeAll(async () => {
    userJwt = signTestUserJwt();

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [PassportModule.register({ defaultStrategy: 'jwt' })],
      controllers: [UpkeyAuthE2eProbeController],
      providers: [
        JwtStrategy,
        JwtAuthGuard,
        ApiKeyAuthGuard,
        ApiKeyOrJwtGuard,
        RolesGuard,
        UpkeyAuthGuard,
        {
          provide: TokenRevocationService,
          useValue: { isTokenRevoked: () => false },
        },
        {
          provide: ApiKeyStrategy,
          useValue: {
            validate: async (req: {
              headers: Record<string, string | string[] | undefined>;
            }) => {
              if (req.headers['x-api-key'] === TEST_USER_API_KEY) {
                return {
                  id: 1,
                  authType: 'api-key',
                  name: 'Upkey E2E API Key User',
                };
              }
              return false;
            },
          },
        },
        { provide: APP_GUARD, useClass: ApiKeyOrJwtGuard },
        { provide: APP_GUARD, useClass: RolesGuard },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.enableVersioning({
      type: VersioningType.URI,
      defaultVersion: '1',
    });
    await app.init();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  function upkeyHeaders(
    overrides: {
      tenantId?: string;
      upkeyApiKey?: string;
      userApiKey?: string;
      bearer?: string;
    } = {},
  ): Record<string, string> {
    const headers: Record<string, string> = {};
    if (overrides.tenantId !== undefined) {
      headers['x-tenant-id'] = overrides.tenantId;
    }
    if (overrides.upkeyApiKey !== undefined) {
      headers['x-upkey-api-key'] = overrides.upkeyApiKey;
    }
    if (overrides.userApiKey !== undefined) {
      headers['x-api-key'] = overrides.userApiKey;
    }
    if (overrides.bearer !== undefined) {
      headers.Authorization = `Bearer ${overrides.bearer}`;
    }
    return headers;
  }

  it('GET probe returns 200 with tenant, JWT, and Upkey x-upkey-api-key', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/extensions/upkey/_e2e-probe')
      .set(
        upkeyHeaders({
          tenantId: TEST_TENANT_ID,
          upkeyApiKey: TEST_UPKEY_API_KEY,
          bearer: userJwt,
        }),
      );

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ok: true });
  });

  it('GET probe returns 200 with tenant, user x-api-key, and Upkey x-upkey-api-key', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/extensions/upkey/_e2e-probe')
      .set(
        upkeyHeaders({
          tenantId: TEST_TENANT_ID,
          upkeyApiKey: TEST_UPKEY_API_KEY,
          userApiKey: TEST_USER_API_KEY,
        }),
      );

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ok: true });
  });

  it('GET probe returns 200 for root user without x-upkey-api-key', async () => {
    const rootJwt = signTestUserJwt('root');

    const response = await request(app.getHttpServer())
      .get('/v1/extensions/upkey/_e2e-probe')
      .set(
        upkeyHeaders({
          tenantId: TEST_TENANT_ID,
          bearer: rootJwt,
        }),
      );

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ok: true });
  });

  it('returns 401 without user auth (no Bearer or x-api-key)', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/extensions/upkey/_e2e-probe')
      .set(
        upkeyHeaders({
          tenantId: TEST_TENANT_ID,
          upkeyApiKey: TEST_UPKEY_API_KEY,
        }),
      );

    expect(response.status).toBe(401);
  });

  it('returns 401 without x-upkey-api-key', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/extensions/upkey/_e2e-probe')
      .set(
        upkeyHeaders({
          tenantId: TEST_TENANT_ID,
          bearer: userJwt,
        }),
      );

    expect(response.status).toBe(401);
  });

  it('returns 401 without x-tenant-id', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/extensions/upkey/_e2e-probe')
      .set(
        upkeyHeaders({
          upkeyApiKey: TEST_UPKEY_API_KEY,
          bearer: userJwt,
        }),
      );

    expect(response.status).toBe(401);
  });

  it('returns 401 with invalid Upkey x-upkey-api-key', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/extensions/upkey/_e2e-probe')
      .set(
        upkeyHeaders({
          tenantId: TEST_TENANT_ID,
          upkeyApiKey: 'not-the-integration-key',
          bearer: userJwt,
        }),
      );

    expect(response.status).toBe(401);
  });

  it('returns 401 with invalid JWT', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/extensions/upkey/_e2e-probe')
      .set(
        upkeyHeaders({
          tenantId: TEST_TENANT_ID,
          upkeyApiKey: TEST_UPKEY_API_KEY,
          bearer: 'invalid.jwt.token',
        }),
      );

    expect(response.status).toBe(401);
  });
});
