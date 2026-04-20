import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessProfile } from '../../entities/access-profile.entity';
import { GetAccessProfileDto } from './get-access-profile.dto';
import { GetAccessProfileUseCase } from './get-access-profile.use-case';

@SwaggerDecorator('Core - AccessProfiles')
@Controller()
export class GetAccessProfileController {
  constructor(
    private readonly getAccessProfileUseCase: GetAccessProfileUseCase,
  ) {}

  @Get('access-profiles/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get access-profile by ID',
  })
  async getAccessProfileById(
    @Param('id') id: number,
    @Query() getAccessProfileDto: GetAccessProfileDto,
  ): Promise<CommonSingleResponseDto<AccessProfile>> {
    getAccessProfileDto.id = Number(id);
    return await this.getAccessProfileUseCase.execute(getAccessProfileDto);
  }
}
