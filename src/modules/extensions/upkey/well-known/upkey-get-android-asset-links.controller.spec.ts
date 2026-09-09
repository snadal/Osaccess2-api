import { type INestApplication, VersioningType } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import request from 'supertest';

import { ANDROID_ASSET_LINKS } from './android-asset-links';
import { APPLE_APP_SITE_ASSOCIATION } from './apple-app-site-association';
import { UpkeyGetAndroidAssetLinksController } from './upkey-get-android-asset-links.controller';

describe('UpkeyGetAndroidAssetLinksController', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UpkeyGetAndroidAssetLinksController],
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
  });

  it('GET /.well-known/assetlinks.json returns the raw Digital Asset Links array', async () => {
    const response = await request(app.getHttpServer()).get(
      '/.well-known/assetlinks.json',
    );

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('application/json');
    expect(response.body).toEqual(ANDROID_ASSET_LINKS);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.data).toBeUndefined();
    expect(response.body.meta).toBeUndefined();
    expect(response.body.traceId).toBeUndefined();
  });

  it('GET /v1/.well-known/assetlinks.json is not registered', async () => {
    const response = await request(app.getHttpServer()).get(
      '/v1/.well-known/assetlinks.json',
    );

    expect(response.status).toBe(404);
  });

  it('GET /.well-known/apple-app-site-association returns the raw Apple AASA object', async () => {
    const response = await request(app.getHttpServer()).get(
      '/.well-known/apple-app-site-association',
    );

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('application/json');
    expect(response.body).toEqual(APPLE_APP_SITE_ASSOCIATION);
    expect(response.body.data).toBeUndefined();
    expect(response.body.meta).toBeUndefined();
    expect(response.body.traceId).toBeUndefined();
    expect(response.body.applinks.details[0].paths).toEqual(['/upkey/hotel/*']);
  });

  it('GET /v1/.well-known/apple-app-site-association is not registered', async () => {
    const response = await request(app.getHttpServer()).get(
      '/v1/.well-known/apple-app-site-association',
    );

    expect(response.status).toBe(404);
  });
});
