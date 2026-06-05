import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Space } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { GetCommonAreaLinkedRoomsUseCase } from '../get-common-area-linked-rooms/get-common-area-linked-rooms.use-case';
import { GetRoomDefaultCommonAreasUseCase } from '../get-room-default-common-areas/get-room-default-common-areas.use-case';
import { SetCommonAreaLinkedRoomsDto } from '../set-common-area-linked-rooms/set-common-area-linked-rooms.dto';
import { SetCommonAreaLinkedRoomsUseCase } from '../set-common-area-linked-rooms/set-common-area-linked-rooms.use-case';
import { SetRoomDefaultCommonAreasDto } from '../set-room-default-common-areas/set-room-default-common-areas.dto';
import { SetRoomDefaultCommonAreasUseCase } from '../set-room-default-common-areas/set-room-default-common-areas.use-case';

@SwaggerDecorator('Core - Spaces / Space Groups')
@Controller()
export class RoomDefaultCommonAreasController {
  constructor(
    private readonly getRoomDefaultCommonAreasUseCase: GetRoomDefaultCommonAreasUseCase,
    private readonly setRoomDefaultCommonAreasUseCase: SetRoomDefaultCommonAreasUseCase,
    private readonly getCommonAreaLinkedRoomsUseCase: GetCommonAreaLinkedRoomsUseCase,
    private readonly setCommonAreaLinkedRoomsUseCase: SetCommonAreaLinkedRoomsUseCase,
  ) {}

  @Get('spaces/:id/default-common-areas')
  @Version('1')
  @ApiOperation({
    summary: 'List default common areas for a room (space group)',
  })
  async getRoomDefaultCommonAreas(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonListResponseDto<Space>> {
    return this.getRoomDefaultCommonAreasUseCase.execute(id);
  }

  @Put('spaces/:id/default-common-areas')
  @Version('1')
  @RequireRights('facilities.infrastructure.update')
  @ApiOperation({
    summary: 'Set default common areas for a room via its space group',
  })
  @HttpCode(HttpStatus.OK)
  async setRoomDefaultCommonAreas(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SetRoomDefaultCommonAreasDto,
  ): Promise<CommonListResponseDto<Space>> {
    return this.setRoomDefaultCommonAreasUseCase.execute(id, dto);
  }

  @Get('spaces/:id/linked-rooms')
  @Version('1')
  @ApiOperation({
    summary: 'List rooms linked to a common area (shared space groups)',
  })
  async getCommonAreaLinkedRooms(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonListResponseDto<Space>> {
    return this.getCommonAreaLinkedRoomsUseCase.execute(id);
  }

  @Put('spaces/:id/linked-rooms')
  @Version('1')
  @RequireRights('facilities.infrastructure.update')
  @ApiOperation({
    summary: 'Set rooms linked to a common area via space groups',
  })
  @HttpCode(HttpStatus.OK)
  async setCommonAreaLinkedRooms(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SetCommonAreaLinkedRoomsDto,
  ): Promise<CommonListResponseDto<Space>> {
    return this.setCommonAreaLinkedRoomsUseCase.execute(id, dto);
  }
}
