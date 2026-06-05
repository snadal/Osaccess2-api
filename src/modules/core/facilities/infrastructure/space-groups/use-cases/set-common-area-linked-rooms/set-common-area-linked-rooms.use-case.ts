import { Injectable, Scope } from '@nestjs/common';
import { Space } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { buildListResponse } from 'src/shared/common/utils';

import { RoomDefaultCommonAreasService } from '../../services/room-default-common-areas.service';
import { SetCommonAreaLinkedRoomsDto } from './set-common-area-linked-rooms.dto';

@Injectable({ scope: Scope.REQUEST })
export class SetCommonAreaLinkedRoomsUseCase {
  constructor(
    private readonly roomDefaultCommonAreasService: RoomDefaultCommonAreasService,
  ) {}

  async execute(
    commonAreaId: number,
    dto: SetCommonAreaLinkedRoomsDto,
  ): Promise<CommonListResponseDto<Space>> {
    const data =
      await this.roomDefaultCommonAreasService.setCommonAreaLinkedRooms(
        commonAreaId,
        dto.roomIds ?? [],
      );

    return buildListResponse({
      data,
      total: data.length,
      page: 1,
      limit: data.length || 1,
    });
  }
}
