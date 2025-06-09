import { Controller, Get, Param, Query } from '@nestjs/common';
import { GetBlockDto } from './get-block.dto';
import { GetBlockUseCase } from './get-block.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { BLOCK_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { ApiKey } from 'src/modules/core/auth/decorators/api-key.decorator';

@SwaggerDecorator('Core - Blocks')
@Controller()
export class GetBlockController {
  constructor(private readonly getBlockUseCase: GetBlockUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('blocks/name/:name')
  async getZoneBlockByName(
    @Param('name') name: string,
    @Query() getBlockDto: GetBlockDto,
  ): Promise<any> {
    getBlockDto.name = name;
    return await this.getBlockUseCase.execute(getBlockDto);
  }

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('blocks/zones/:index')
  async getZoneBlockByIndex(
    @Param('index') index: number,
    @Query() getBlockDto: GetBlockDto,
  ): Promise<any> {
    getBlockDto.index = index;
    getBlockDto.type = BLOCK_ENTITY_TYPE_ENUM.ZONE;
    return await this.getBlockUseCase.execute(getBlockDto);
  }

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('blocks/floors/:index')
  async getFloorBlockByIndex(
    @Param('index') index: number,
    @Query() getBlockDto: GetBlockDto,
  ): Promise<any> {
    getBlockDto.index = index;
    getBlockDto.type = BLOCK_ENTITY_TYPE_ENUM.FLOOR;
    return await this.getBlockUseCase.execute(getBlockDto);
  }

  @ApiKey()
  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('blocks/:id')
  async getBlockById(
    @Param('id') id: number,
    @Query() getBlockDto: GetBlockDto,
  ): Promise<any> {
    getBlockDto.id = id;
    return await this.getBlockUseCase.execute(getBlockDto);
  }
}
