import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Lock } from '../../entities/lock.entity';
import { CreateLockDto } from './create-lock.dto';
import { CreateLockUseCase } from './create-lock.use-case';

@SwaggerDecorator('Core - Locks')
@Controller()
export class CreateLockController {
  constructor(private readonly createLockUseCase: CreateLockUseCase) {}

  @Post('locks')
  @Version('1')
  @ApiOperation({
    summary: 'Create lock',
  })
  async createLock(
    @Body() createLockDto: CreateLockDto,
  ): Promise<CommonSingleResponseDto<Lock>> {
    return await this.createLockUseCase.execute(createLockDto);
  }
}
