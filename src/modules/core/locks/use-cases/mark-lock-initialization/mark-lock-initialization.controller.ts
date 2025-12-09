import {
  Body,
  Controller,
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
import { MarkLockInitializationDto } from './mark-lock-initialization.dto';
import { MarkLockInitializationUseCase } from './mark-lock-initialization.use-case';

@SwaggerDecorator('Core - Locks')
@Controller()
export class MarkLockInitializationController {
  constructor(
    private readonly markLockInitializationUseCase: MarkLockInitializationUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('locks/:id/mark-initialization')
  @Version('1')
  @ApiOperation({
    summary: 'Mark lock initialization status',
  })
  async markLockInitialization(
    @Param('id', ParseIntPipe) id: number,
    @Body() markLockInitializationDto: MarkLockInitializationDto,
  ): Promise<CommonSingleResponseDto<Lock>> {
    return await this.markLockInitializationUseCase.execute(
      id,
      markLockInitializationDto,
    );
  }
}
