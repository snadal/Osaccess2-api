import {
  Body,
  Controller,
  Headers,
  HttpCode,
  Post,
  Res,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import type { Response } from 'express';
import {
  authCookieDomain,
  authCookieMaxAgeMs,
  authCookieName,
  authCookieSameSite,
  authCookieSecure,
} from 'src/config';
import { Public } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators';

import { PostLoginDto } from './post-login.dto';
import { PostLoginUseCase } from './post-login.use-case';

@SwaggerDecorator('Extensions - Auth')
@Controller()
export class PostLoginController {
  constructor(private readonly postLoginUseCase: PostLoginUseCase) {}

  @Public()
  @HttpCode(200)
  @Post('extensions/iam/auth/login')
  @Version('1')
  @ApiOperation({
    summary: 'User login',
  })
  async login(
    @Body() authLoginDto: PostLoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<any> {
    const result = await this.postLoginUseCase.execute(authLoginDto);

    if (result?.accessToken) {
      res.cookie(authCookieName, result.accessToken, {
        httpOnly: true,
        secure: authCookieSecure,
        sameSite: authCookieSameSite,
        domain: authCookieDomain,
        path: '/',
        maxAge: authCookieMaxAgeMs,
      });
    }

    // Keep returning the accessToken for backwards compatibility.
    return result;
  }

  // Deprecated endpoint for backwards compatibility.
  @Public()
  @HttpCode(200)
  @Post('extensions/auth/login')
  @Version('1')
  @ApiOperation({
    summary: 'User login (deprecated)',
  })
  async loginDeprecated(
    @Body() authLoginDto: PostLoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<any> {
    const result = await this.postLoginUseCase.execute(authLoginDto);

    if (result?.accessToken) {
      res.cookie(authCookieName, result.accessToken, {
        httpOnly: true,
        secure: authCookieSecure,
        sameSite: authCookieSameSite,
        domain: authCookieDomain,
        path: '/',
        maxAge: authCookieMaxAgeMs,
      });
    }

    // Keep returning the accessToken for backwards compatibility.
    return result;
  }

  @Public()
  @HttpCode(200)
  @Post('extensions/iam/auth/exchange')
  @Version('1')
  @ApiOperation({
    summary: 'Exchange bearer token for auth cookie',
  })
  async exchange(
    @Headers('authorization') authorization: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true }> {
    const token = authorization?.startsWith('Bearer ')
      ? authorization.slice('Bearer '.length).trim()
      : null;

    if (token) {
      res.cookie(authCookieName, token, {
        httpOnly: true,
        secure: authCookieSecure,
        sameSite: authCookieSameSite,
        domain: authCookieDomain,
        path: '/',
        maxAge: authCookieMaxAgeMs,
      });
    }

    return { ok: true };
  }
}
