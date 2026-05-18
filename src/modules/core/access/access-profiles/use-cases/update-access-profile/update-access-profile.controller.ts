import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessProfile } from '../../entities/access-profile.entity';
import { UpdateAccessProfileDto } from './update-access-profile.dto';
import { UpdateAccessProfileUseCase } from './update-access-profile.use-case';

@SwaggerDecorator('Core - AccessProfiles')
@Controller()
export class UpdateAccessProfileController {
  constructor(
    private readonly updateAccessProfileUseCase: UpdateAccessProfileUseCase,
  ) {}

  @Put('access-profiles/:id')
  @Version('1')
  @RequireRights('staff.accessProfiles.update')
  @ApiOperation({
    summary: 'Update access-profile by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateAccessProfileById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAccessProfileDto: UpdateAccessProfileDto,
  ): Promise<CommonSingleResponseDto<AccessProfile>> {
    updateAccessProfileDto.id = id;
    return await this.updateAccessProfileUseCase.execute(
      updateAccessProfileDto,
    );
  }
}
