import {
  Body,
  Controller,
  Headers,
  HttpCode,
  Post,
  Req,
  Res,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import {
  authCookieDomain,
  authCookieMaxAgeMs,
  authCookieName,
  authCookieSameSite,
  authCookieSecure,
} from 'src/config';
import { TokenRevocationService } from 'src/shared/auth/services/token-revocation.service';
import { PostLoginDto } from 'src/modules/extensions/auth/use-cases/post-login/post-login.dto';
import { PostLoginUseCase } from 'src/modules/extensions/auth/use-cases/post-login/post-login.use-case';
import { Public } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators';
import type { Request, Response } from 'express';

@SwaggerDecorator('Extensions - Auth')
@Controller()
export class PostLoginController {
  constructor(
    private readonly postLoginUseCase: PostLoginUseCase,
    private readonly tokenRevocationService: TokenRevocationService,
  ) {}

  @Public()
  @HttpCode(200)
  @Post('extensions/auth/login')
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

  @Public()
  @HttpCode(200)
  @Post('extensions/auth/logout')
  @Version('1')
  @ApiOperation({
    summary: 'Logout (clears auth cookie)',
  })
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true }> {
    const token = this.extractRawToken(req);
    if (token) {
      this.tokenRevocationService.revokeToken(token);
    }

    res.clearCookie(authCookieName, {
      domain: authCookieDomain,
      path: '/',
    });
    return { ok: true };
  }

  @Public()
  @HttpCode(200)
  @Post('extensions/auth/exchange')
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

  private extractRawToken(req: Request): string | null {
    const authHeader = req?.headers?.authorization;
    if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      return authHeader.slice('Bearer '.length).trim();
    }

    if (req?.cookies && typeof req.cookies[authCookieName] === 'string') {
      return req.cookies[authCookieName];
    }

    if (typeof req?.query?.accessToken === 'string') {
      return req.query.accessToken;
    }

    return null;
  }
}
