import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessProfile } from '../../entities/access-profile.entity';
import { CreateAccessProfileDto } from './create-access-profile.dto';
import { CreateAccessProfileUseCase } from './create-access-profile.use-case';

@SwaggerDecorator('Core - AccessProfiles')
@Controller()
export class CreateAccessProfileController {
  constructor(
    private readonly createAccessProfileUseCase: CreateAccessProfileUseCase,
  ) {}

  @Post('access-profiles')
  @Version('1')
  @RequireRights('staff.accessProfiles.create')
  @ApiOperation({
    summary: 'Create a new access-profile',
  })
  async createAccessProfile(
    @Body() createAccessProfileDto: CreateAccessProfileDto,
  ): Promise<CommonSingleResponseDto<AccessProfile>> {
    return await this.createAccessProfileUseCase.execute(
      createAccessProfileDto,
    );
  }
}
