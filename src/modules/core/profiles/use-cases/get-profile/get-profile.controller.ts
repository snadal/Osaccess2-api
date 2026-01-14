import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Profile } from '../../entities/profile.entity';
import { GetProfileDto } from './get-profile.dto';
import { GetProfileUseCase } from './get-profile.use-case';

@SwaggerDecorator('Core - Profiles')
@Controller()
export class GetProfileController {
  constructor(private readonly getProfileUseCase: GetProfileUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('profiles/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get profile by ID',
  })
  async getProfileById(
    @Param('id') id: number,
    @Query() getProfileDto: GetProfileDto,
  ): Promise<CommonSingleResponseDto<Profile>> {
    getProfileDto.id = Number(id);
    return await this.getProfileUseCase.execute(getProfileDto);
  }
}
