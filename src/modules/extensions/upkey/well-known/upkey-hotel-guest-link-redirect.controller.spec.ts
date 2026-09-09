import { type INestApplication, VersioningType } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { GetSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/get-settings/get-settings.use-case';
import request from 'supertest';

import { UpkeyHotelGuestLinkRedirectController } from './upkey-hotel-guest-link-redirect.controller';

const SETTINGS_IOS =
  'https://itunes.apple.com/us/app/upaccess-key/id1455347026';
const SETTINGS_ANDROID =
  'https://play.google.com/store/apps/details?id=com.omnitecsystems.upaccess-key';

describe('UpkeyHotelGuestLinkRedirectController', () => {
  let app: INestApplication;
  const getSettingsUseCase = {
    execute: jest.fn(),
  };

  beforeEach(async () => {
    getSettingsUseCase.execute.mockResolvedValue({
      data: {
        ekeyAccessCredentialMovileAppIOSURL: SETTINGS_IOS,
        ekeyAccessCredentialMovileAppAndroidURL: SETTINGS_ANDROID,
      },
    });

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UpkeyHotelGuestLinkRedirectController],
      providers: [
        { provide: GetSettingsUseCase, useValue: getSettingsUseCase },
      ],
    }).compile();

    app = module.createNestApplication();
    app.enableVersioning({
      type: VersioningType.URI,
      defaultVersion: '1',
    });
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    jest.clearAllMocks();
  });

  it('GET /upkey/hotel/:token 302 to settings iOS URL on iPhone User-Agent', async () => {
    const response = await request(app.getHttpServer())
      .get('/upkey/hotel/00A-ADKV42A')
      .set(
        'User-Agent',
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
      )
      .redirects(0);

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe(SETTINGS_IOS);
    expect(getSettingsUseCase.execute).toHaveBeenCalled();
  });

  it('GET /upkey/hotel/:token 302 to settings Android URL on Android User-Agent', async () => {
    const response = await request(app.getHttpServer())
      .get('/upkey/hotel/00A-ADKV42A')
      .set('User-Agent', 'Mozilla/5.0 (Linux; Android 14)')
      .redirects(0);

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe(SETTINGS_ANDROID);
  });

  it('GET /upkey/hotel/:token falls back to Android settings URL when User-Agent is unknown', async () => {
    const response = await request(app.getHttpServer())
      .get('/upkey/hotel/00A-ADKV42A')
      .set('User-Agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)')
      .redirects(0);

    expect(response.status).toBe(302);
    expect(response.headers.location).toBe(SETTINGS_ANDROID);
  });

  it('GET /check-in/:token is not registered', async () => {
    const response = await request(app.getHttpServer())
      .get('/check-in/00A-ADKV42A')
      .redirects(0);

    expect(response.status).toBe(404);
  });

  it('GET /v1/upkey/hotel/:token is not registered', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/upkey/hotel/00A-ADKV42A')
      .redirects(0);

    expect(response.status).toBe(404);
  });
});
