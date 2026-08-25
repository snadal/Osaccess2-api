import { Controller, Get, Request, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { UpkeyUserWithAccess } from 'src/modules/extensions/upkey/shared/upkey-user-with-access.types';
import { UpkeyAuth } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { UpkeyGetStaffUserMeUseCase } from './upkey-get-staff-user-me.use-case';

@UpkeyAuth()
@SwaggerDecorator('Extensions - Upkey')
@Controller()
export class UpkeyGetStaffUserMeController {
  constructor(
    private readonly upkeyGetStaffUserMeUseCase: UpkeyGetStaffUserMeUseCase,
  ) {}

  @Version('1')
  @Get('extensions/upkey/staff/users/me')
  @ApiOperation({
    summary: 'Get authenticated staff user with active mobile keys for Upkey',
    description:
      'Returns the JWT / `x-api-key` staff user and their active MOBILE_KEY access-keys. Requires `x-tenant-id`, user JWT or `x-api-key`, and Upkey `x-upkey-api-key`.',
  })
  async upkeyGetStaffUserMe(
    @Request() req: { user: { id: number } },
  ): Promise<CommonSingleResponseDto<UpkeyUserWithAccess>> {
    return this.upkeyGetStaffUserMeUseCase.execute({
      userId: req.user.id,
    });
  }
}
