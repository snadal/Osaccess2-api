import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Res,
  VERSION_NEUTRAL,
} from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiProduces } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { Response } from 'express';
import { Public } from 'src/shared/auth/decorators/public.decorator';
import { SkipTenantValidation } from 'src/shared/auth/decorators/skip-tenant-validation.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { ANDROID_ASSET_LINKS } from './android-asset-links';
import { APPLE_APP_SITE_ASSOCIATION } from './apple-app-site-association';

@SwaggerDecorator('Extensions - Upkey')
@Controller({ path: '.well-known', version: VERSION_NEUTRAL })
export class UpkeyGetAndroidAssetLinksController {
  @SkipThrottle()
  @Public()
  @SkipTenantValidation()
  @Get('assetlinks.json')
  @HttpCode(HttpStatus.OK)
  @ApiProduces('application/json')
  @ApiOperation({
    summary: 'Android Digital Asset Links (Upkey)',
    description:
      'Public statement for Android App Links of `com.omnitecsystems.upkey2`. ' +
      'Google requires GET /.well-known/assetlinks.json with the raw JSON array ' +
      '(no `{ data, meta, traceId }` envelope).',
  })
  @ApiOkResponse({
    description: 'Digital Asset Links statement',
    schema: {
      example: ANDROID_ASSET_LINKS,
    },
  })
  getAndroidAssetLinks(@Res() res: Response): void {
    // @Res() bypasses HttpResponseInterceptor wrapping (arrays would become { data }).
    res.status(HttpStatus.OK).json(ANDROID_ASSET_LINKS);
  }

  @SkipThrottle()
  @Public()
  @SkipTenantValidation()
  @Get('apple-app-site-association')
  @HttpCode(HttpStatus.OK)
  @ApiProduces('application/json')
  @ApiOperation({
    summary: 'Apple App Site Association (Upkey)',
    description:
      'Public statement for iOS Universal Links of `com.omnitecsystems.upkey2`. ' +
      'Apple requires GET /.well-known/apple-app-site-association with the raw JSON object ' +
      '(no `{ data, meta, traceId }` envelope). Paths: `/upkey/hotel/*`.',
  })
  @ApiOkResponse({
    description: 'Apple App Site Association statement',
    schema: {
      example: APPLE_APP_SITE_ASSOCIATION,
    },
  })
  getAppleAppSiteAssociation(@Res() res: Response): void {
    res.status(HttpStatus.OK).json(APPLE_APP_SITE_ASSOCIATION);
  }
}
