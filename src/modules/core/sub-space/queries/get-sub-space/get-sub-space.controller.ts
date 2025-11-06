import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SubSpace } from 'src/modules/core/sub-space/entities/sub-space.entity';
import { GetSubSpaceDto } from 'src/modules/core/sub-space/queries/get-sub-space/get-sub-space.dto';
import { GetSubSpaceUseCase } from 'src/modules/core/sub-space/queries/get-sub-space/get-sub-space.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

/**
 * Future mixed endpoint routes:
 * GET spaces/:spaceId/sub-spaces/:subSpaceId
 */

@SwaggerDecorator('Core - SubSpaces')
@Controller()
export class GetSubSpaceController {
  constructor(private readonly getSubSpaceUseCase: GetSubSpaceUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('sub-spaces/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get sub space by id',
  })
  async getSubSpaceById(
    @Param('id', ParseIntPipe) id: number,
    @Query() getSubSpaceDto: GetSubSpaceDto,
  ): Promise<CommonSingleResponseDto<SubSpace>> {
    getSubSpaceDto.id = id;
    return await this.getSubSpaceUseCase.execute(getSubSpaceDto);
  }
}
