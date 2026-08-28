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
}
