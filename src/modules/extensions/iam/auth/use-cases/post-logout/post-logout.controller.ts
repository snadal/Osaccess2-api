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
import { authCookieDomain, authCookieName } from 'src/config';
import { Public } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators';

import { PostLogoutDto } from './post-logout.dto';
import { PostLogoutUseCase } from './post-logout.use-case';

@SwaggerDecorator('Extensions - Auth')
@Controller()
export class PostLogoutController {
  constructor(private readonly postLogoutUseCase: PostLogoutUseCase) {}

  @Public()
  @HttpCode(200)
  @Post('extensions/iam/auth/logout')
  @Version('1')
  @ApiOperation({
    summary: 'Logout (revokes bearer token and clears auth cookie)',
  })
  async logout(
    @Body() dto: PostLogoutDto,
    @Headers('authorization') authorization: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true }> {
    const result = this.postLogoutUseCase.execute(dto, authorization);

    res.clearCookie(authCookieName, {
      domain: authCookieDomain,
      path: '/',
    });

    return result;
  }
}
