import { Injectable, Scope } from '@nestjs/common';
import { Space } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { buildListResponse } from 'src/shared/common/utils';

import { RoomDefaultCommonAreasService } from '../../services/room-default-common-areas.service';
import { SetRoomDefaultCommonAreasDto } from './set-room-default-common-areas.dto';

@Injectable({ scope: Scope.REQUEST })
export class SetRoomDefaultCommonAreasUseCase {
  constructor(
    private readonly roomDefaultCommonAreasService: RoomDefaultCommonAreasService,
  ) {}

  async execute(
    roomId: number,
    dto: SetRoomDefaultCommonAreasDto,
  ): Promise<CommonListResponseDto<Space>> {
    const data =
      await this.roomDefaultCommonAreasService.setRoomDefaultCommonAreas(
        roomId,
        dto.commonAreaIds ?? [],
      );

    return buildListResponse({
      data,
      total: data.length,
      page: 1,
      limit: data.length || 1,
    });
  }
}
