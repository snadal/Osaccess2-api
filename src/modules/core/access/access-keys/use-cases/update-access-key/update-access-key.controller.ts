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

import { AccessKey } from '../../entities/access-key.entity';
import { UpdateAccessKeyDto } from './update-access-key.dto';
import { UpdateAccessKeyUseCase } from './update-access-key.use-case';

@SwaggerDecorator('Core - AccessKeys')
@Controller()
export class UpdateAccessKeyController {
  constructor(
    private readonly updateAccessKeyUseCase: UpdateAccessKeyUseCase,
  ) {}

  @Put('access-keys/:id')
  @Version('1')
  @RequireRights('staff.users.update')
  @ApiOperation({
    summary: 'Update access-key by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateAccessKeyById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAccessKeyDto: UpdateAccessKeyDto,
  ): Promise<CommonSingleResponseDto<AccessKey>> {
    updateAccessKeyDto.id = id;
    return await this.updateAccessKeyUseCase.execute(updateAccessKeyDto);
  }
}
