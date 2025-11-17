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
import { UpdateLockDto } from './update-lock.dto';
import { UpdateLockUseCase } from './update-lock.use-case';

@SwaggerDecorator('Core - Locks')
@Controller()
export class UpdateLockController {
  constructor(private readonly updateLockUseCase: UpdateLockUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('locks/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update lock by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateLockById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateLockDto: UpdateLockDto,
  ): Promise<CommonSingleResponseDto<Lock>> {
    updateLockDto.id = id;
    return await this.updateLockUseCase.execute(updateLockDto);
  }
}
