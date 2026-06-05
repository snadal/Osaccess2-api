import { Injectable, Scope } from '@nestjs/common';
import { Space } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { buildListResponse } from 'src/shared/common/utils';

import { RoomDefaultCommonAreasService } from '../../services/room-default-common-areas.service';

@Injectable({ scope: Scope.REQUEST })
export class GetRoomDefaultCommonAreasUseCase {
  constructor(
    private readonly roomDefaultCommonAreasService: RoomDefaultCommonAreasService,
  ) {}

  async execute(roomId: number): Promise<CommonListResponseDto<Space>> {
    const data =
      await this.roomDefaultCommonAreasService.getRoomDefaultCommonAreas(
        roomId,
      );

    return buildListResponse({
      data,
      total: data.length,
      page: 1,
      limit: data.length || 1,
    });
  }
}
