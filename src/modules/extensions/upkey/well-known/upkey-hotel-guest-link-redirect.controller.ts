import {
  Controller,
  Get,
  Headers,
  Inject,
  Logger,
  Param,
  Res,
  VERSION_NEUTRAL,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { ApiFoundResponse, ApiOperation, ApiParam } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { Request, Response } from 'express';
import { EXTENSION_SETTINGS_ENTITY_FIELDS_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { GetSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/get-settings/get-settings.use-case';
import { decodeUpkeyGuestTokenOsadminTenantId } from 'src/modules/extensions/upkey/shared/encode-upkey-guest-token.util';
import { Public } from 'src/shared/auth/decorators/public.decorator';
import { SkipTenantValidation } from 'src/shared/auth/decorators/skip-tenant-validation.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Extensions - Upkey')
@Controller({ path: 'upkey/hotel', version: VERSION_NEUTRAL })
export class UpkeyHotelGuestLinkRedirectController {
  private readonly logger = new Logger(
    UpkeyHotelGuestLinkRedirectController.name,
  );

  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getSettingsUseCase: GetSettingsUseCase,
  ) {}

  @SkipThrottle()
  @Public()
  @SkipTenantValidation()
  @Get(':token')
  @ApiOperation({
    summary: 'Upkey hotel guest Universal Link fallback',
    description:
      'When the Upkey app is not installed, redirects (302) to the tenant store URLs from settings ' +
      '(`ekeyAccessCredentialMovileAppIOSURL` / `ekeyAccessCredentialMovileAppAndroidURL`). ' +
      'Decodes `tenantRef` from the guest token to load that tenant. Does not load the reservation.',
  })
  @ApiParam({
    name: 'token',
    example: '00A-ADKV42A',
    description: 'Guest token `{tenantRef}-{policyCode}` (FEATURE_319)',
  })
  @ApiFoundResponse({ description: 'Redirect to Upkey store' })
  async redirectToStore(
    @Param('token') token: string,
    @Headers('user-agent') userAgent: string | undefined,
    @Res() res: Response,
  ): Promise<void> {
    const storeUrl = await this.resolveStoreUrl(token, userAgent);
    if (!storeUrl) {
      res.status(404).end();
      return;
    }
    res.redirect(302, storeUrl);
  }

  private async resolveStoreUrl(
    token: string,
    userAgent: string | undefined,
  ): Promise<string> {
    const osadminTenantId = decodeUpkeyGuestTokenOsadminTenantId(token);
    if (osadminTenantId !== null) {
      this.request.headers['x-tenant-id'] = String(osadminTenantId);
    }

    const { iosUrl, androidUrl } = await this.loadStoreUrlsFromSettings();
    const isIos = /iPhone|iPad|iPod/i.test(userAgent ?? '');
    if (isIos) {
      return iosUrl || androidUrl;
    }
    return androidUrl || iosUrl;
  }

  private async loadStoreUrlsFromSettings(): Promise<{
    iosUrl: string;
    androidUrl: string;
  }> {
    try {
      const { data } = await this.getSettingsUseCase.execute({
        fields: [
          EXTENSION_SETTINGS_ENTITY_FIELDS_ENUM.EKEY_ACCESS_CREDENTIAL_MOVILE_APP_IOS_URL,
          EXTENSION_SETTINGS_ENTITY_FIELDS_ENUM.EKEY_ACCESS_CREDENTIAL_MOVILE_APP_ANDROID_URL,
        ],
      });
      return {
        iosUrl: data.ekeyAccessCredentialMovileAppIOSURL?.trim() ?? '',
        androidUrl: data.ekeyAccessCredentialMovileAppAndroidURL?.trim() ?? '',
      };
    } catch (error) {
      this.logger.warn(
        `Failed to load store URLs from settings: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
      return { iosUrl: '', androidUrl: '' };
    }
  }
}
