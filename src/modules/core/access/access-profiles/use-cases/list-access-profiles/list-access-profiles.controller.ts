import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { ApiKey } from 'src/shared/auth/decorators/api-key.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { AccessProfile } from '../../entities/access-profile.entity';
import { ListAccessProfilesDto } from './list-access-profiles.dto';
import { ListAccessProfilesUseCase } from './list-access-profiles.use-case';

@SwaggerDecorator('Core - AccessProfiles')
@Controller()
export class ListAccessProfilesController {
  constructor(
    private readonly listAccessProfilesUseCase: ListAccessProfilesUseCase,
  ) {}

  @ApiKey()
  @Get('access-profiles')
  @Version('1')
  @ApiOperation({
    summary: 'List access-profiles',
  })
  async listAccessProfiles(
    @Query() listAccessProfilesDto: ListAccessProfilesDto,
  ): Promise<CommonListResponseDto<AccessProfile>> {
    return await this.listAccessProfilesUseCase.execute(listAccessProfilesDto);
  }
}
