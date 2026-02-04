import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { CreateKeycardDataOnLockDto } from './create-keycard-data-on-lock.dto';
import { CreateKeycardDataOnLockUseCase } from './create-keycard-data-on-lock.use-case';

@SwaggerDecorator('Core - Keys - Keycard Data On Lock')
@Controller()
export class CreateKeycardDataOnLockController {
  constructor(
    private readonly createKeycardDataOnLockUseCase: CreateKeycardDataOnLockUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('keys/keycard-data-on-lock')
  @Version('1')
  @ApiOperation({
    summary: 'Create keycard data on lock',
  })
  async createKeycardDataOnLock(
    @Body() createKeycardDataOnLockDto: CreateKeycardDataOnLockDto,
  ): Promise<any> {
    return await this.createKeycardDataOnLockUseCase.execute(
      createKeycardDataOnLockDto,
    );
  }
}
