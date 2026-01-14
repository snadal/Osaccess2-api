import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { ApiKey } from 'src/shared/auth/decorators/api-key.decorator';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { Profile } from '../../entities/profile.entity';
import { ListProfilesDto } from './list-profiles.dto';
import { ListProfilesUseCase } from './list-profiles.use-case';

@SwaggerDecorator('Core - Profiles')
@Controller()
export class ListProfilesController {
  constructor(
    private readonly listProfilesUseCase: ListProfilesUseCase,
  ) {}

  @ApiKey()
  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('profiles')
  @Version('1')
  @ApiOperation({
    summary: 'List profiles',
  })
  async listProfiles(
    @Query() listProfilesDto: ListProfilesDto,
  ): Promise<CommonListResponseDto<Profile>> {
    return await this.listProfilesUseCase.execute(listProfilesDto);
  }
}
