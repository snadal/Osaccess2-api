import { type INestApplication, VersioningType } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import request from 'supertest';

import { UpkeyHotelGuestLinkRedirectController } from './upkey-hotel-guest-link-redirect.controller';

const UPKEY_IOS = 'https://apps.apple.com/mx/app/upkey-2/id6572281374';
const UPKEY_ANDROID =
  'https://play.google.com/store/apps/details?id=com.omnitecsystems.upkey2&hl=es_MX';

describe('UpkeyHotelGuestLinkRedirectController', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UpkeyHotelGuestLinkRedirectController],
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

  it('GET /upkey/hotel/:token renders landing with open-in-app button and fixed Upkey2 store URLs on iPhone User-Agent', async () => {
    const response = await request(app.getHttpServer())
      .get('/upkey/hotel/00A-ADKV42A')
      .set(
        'User-Agent',
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
      );

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('text/html');
    expect(response.text).toContain('upkey://app/00A-ADKV42A');
    expect(response.text).toContain('Abrir en Upkey');
    expect(response.text).toContain(UPKEY_IOS);
    expect(response.text).toContain('details?id=com.omnitecsystems.upkey2');
    expect(response.text).toContain('hl=es_MX');
  });

  it('GET /upkey/hotel/:token renders the same landing on Android User-Agent', async () => {
    const response = await request(app.getHttpServer())
      .get('/upkey/hotel/00A-ADKV42A')
      .set('User-Agent', 'Mozilla/5.0 (Linux; Android 14)');

    expect(response.status).toBe(200);
    expect(response.text).toContain('upkey://app/00A-ADKV42A');
    expect(response.text).toContain(UPKEY_IOS);
    expect(response.text).toContain('details?id=com.omnitecsystems.upkey2');
    expect(response.text).toContain('hl=es_MX');
  });

  it('GET /upkey/hotel/:token renders the same landing when User-Agent is unknown', async () => {
    const response = await request(app.getHttpServer())
      .get('/upkey/hotel/00A-ADKV42A')
      .set('User-Agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)');

    expect(response.status).toBe(200);
    expect(response.text).toContain(UPKEY_IOS);
    expect(response.text).toContain('details?id=com.omnitecsystems.upkey2');
    expect(response.text).toContain('hl=es_MX');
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
