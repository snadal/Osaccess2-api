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
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Lock } from '../../entities/lock.entity';
import { PutLockDto } from './put-lock.dto';
import { PutLockUseCase } from './put-lock.use-case';

@SwaggerDecorator('Core - Locks')
@Controller()
export class PutLockController {
  constructor(private readonly putLockUseCase: PutLockUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('locks/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update lock by id',
  })
  @HttpCode(HttpStatus.OK)
  async putLockById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putLockDto: PutLockDto,
  ): Promise<CommonSingleResponseDto<Lock>> {
    putLockDto.id = id;
    return await this.putLockUseCase.execute(putLockDto);
  }
}
