import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { AccessKey } from '../../entities/access-key.entity';
import { ListAccessKeysDto } from './list-access-keys.dto';
import { ListAccessKeysUseCase } from './list-access-keys.use-case';

/**
 * To implement:
 * GET /users/:userId/accessKeys
 * GET /spaces/:spaceId/accessKeys
 * GET /sub-spaces/:subSpaceId/accessKeys
 * GET /lock-slots/:lockSlotId/accessKeys
 */

@SwaggerDecorator('Core - AccessKeys')
@Controller()
export class ListAccessKeysController {
  constructor(private readonly listAccessKeysUseCase: ListAccessKeysUseCase) {}

  @Get('access-keys')
  @Version('1')
  @ApiOperation({
    summary: 'List access-keys',
  })
  async listAccessKeys(
    @Query() listAccessKeysDto: ListAccessKeysDto,
  ): Promise<CommonListResponseDto<AccessKey>> {
    return await this.listAccessKeysUseCase.execute(listAccessKeysDto);
  }
}
