import {
  Controller,
  Get,
  Inject,
  Param,
  Res,
  VERSION_NEUTRAL,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { ApiOkResponse, ApiOperation, ApiParam } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { Request, Response } from 'express';
import { decodeUpkeyGuestTokenOsadminTenantId } from 'src/modules/extensions/upkey/shared/encode-upkey-guest-token.util';
import { Public } from 'src/shared/auth/decorators/public.decorator';
import { SkipTenantValidation } from 'src/shared/auth/decorators/skip-tenant-validation.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

/**
 * Store URLs fijas de Upkey2 (no se leen de settings).
 */
const UPKEY_IOS_STORE_URL =
  'https://apps.apple.com/mx/app/upkey-2/id6572281374';
const UPKEY_ANDROID_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.omnitecsystems.upkey2&hl=es_MX';

@SwaggerDecorator('Extensions - Upkey')
@Controller({ path: 'upkey/hotel', version: VERSION_NEUTRAL })
export class UpkeyHotelGuestLinkRedirectController {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
  ) {}

  @SkipThrottle()
  @Public()
  @SkipTenantValidation()
  @Get(':token')
  @ApiOperation({
    summary: 'Upkey hotel guest Universal Link fallback',
    description:
      'When the Upkey app is not installed, renders a landing page with an "Abrir en Upkey" button ' +
      '(`upkey://app/{token}` custom scheme) and the fixed Upkey2 store URLs. ' +
      'Decodes `tenantRef` from the guest token to keep the tenant context. Does not load the reservation.',
  })
  @ApiParam({
    name: 'token',
    example: '00A-ADKV42A',
    description: 'Guest token `{tenantRef}-{policyCode}` (FEATURE_319)',
  })
  @ApiOkResponse({ description: 'Upkey guest link landing with open-in-app button' })
  async openGuestLinkPage(
    @Param('token') token: string,
    @Res() res: Response,
  ): Promise<void> {
    this.setTenantContext(token);
    res
      .status(200)
      .type('text/html; charset=utf-8')
      .send(
        buildUpkeyGuestLinkPage(
          token,
          UPKEY_IOS_STORE_URL,
          UPKEY_ANDROID_STORE_URL,
        ),
      );
  }

  private setTenantContext(token: string): void {
    const osadminTenantId = decodeUpkeyGuestTokenOsadminTenantId(token);
    if (osadminTenantId !== null) {
      this.request.headers['x-tenant-id'] = String(osadminTenantId);
    }
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Landing fallback (igual que rentandpass.pro/upkey): botón "Abrir en Upkey"
 * con el custom scheme `upkey://app/{token}` (intento automático silencioso
 * vía iframe + botón manual) y enlaces fijos a las tiendas de Upkey2.
 */
function buildUpkeyGuestLinkPage(
  token: string,
  iosUrl: string,
  androidUrl: string,
): string {
  const safeToken = escapeHtml(token);
  const safeIosUrl = escapeHtml(iosUrl);
  const safeAndroidUrl = escapeHtml(androidUrl);
  const appUrl = `upkey://app/${encodeURIComponent(token)}`;
  const storeLinks = [
    safeIosUrl ? `<a href="${safeIosUrl}">App Store</a>` : '',
    safeAndroidUrl ? `<a href="${safeAndroidUrl}">Google Play</a>` : '',
  ]
    .filter(Boolean)
    .join('');

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Abrir reserva en Upkey</title>
<style>
body{font-family:-apple-system,system-ui,sans-serif;text-align:center;padding:48px 20px;color:#222}
.btn{display:inline-block;margin-top:24px;padding:14px 32px;background:#0080B1;color:#fff;border-radius:12px;text-decoration:none;font-size:18px}
.stores{margin-top:24px;font-size:14px;color:#666}
.stores a{color:#0080B1;margin:0 8px}
</style>
</head>
<body>
<h1>Abre tu reserva en Upkey</h1>
<p>Reserva ${safeToken}</p>
<a class="btn" href="${appUrl}">Abrir en Upkey</a>
<div class="stores">¿No tienes la app? ${storeLinks}</div>
<script>
(function(){
  var f = document.createElement("iframe");
  f.style.display = "none";
  f.src = "${appUrl}";
  document.body.appendChild(f);
})();
</script>
</body>
</html>`;
}
