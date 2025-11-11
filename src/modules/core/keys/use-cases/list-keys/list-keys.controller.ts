import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { Key } from '../../entities/key.entity';
import { ListKeysDto } from './list-keys.dto';
import { ListKeysUseCase } from './list-keys.use-case';

/**
 * To implement:
 * GET /users/:userId/keys
 * GET /spaces/:spaceId/keys
 * GET /sub-spaces/:subSpaceId/keys
 * GET /lock-slots/:lockSlotId/keys
 */

@SwaggerDecorator('Core - Keys')
@Controller()
export class ListKeysController {
  constructor(private readonly listKeysUseCase: ListKeysUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('keys')
  @Version('1')
  @ApiOperation({
    summary: 'List keys',
  })
  async listKeys(
    @Query() listKeysDto: ListKeysDto,
  ): Promise<CommonListResponseDto<Key>> {
    return await this.listKeysUseCase.execute(listKeysDto);
  }
}
