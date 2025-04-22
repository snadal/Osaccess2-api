import { Injectable, Scope } from '@nestjs/common';
import { TenantRepositoryService } from '../../repository/tenant-repository.service';
import { Block } from 'src/modules/core/block/entities/block.entity';
import { Repository } from 'typeorm';
import { BLOCK_ENTITY_TYPE_ENUM } from 'src/lib/constants/enum.constant';
import { GetTenantInfrastructureDto } from './get-tenant-infrastructure.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetTenantInfrastructureUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(
    getTenantInfrastructureDto: GetTenantInfrastructureDto,
  ): Promise<any> {
    try {
      // DTO VALIDATION.

      const { type, ...rest } = getTenantInfrastructureDto;

      // REPOSITORIEs.

      const BlockZoneListRepository: Repository<Block> =
        await this.tenantRepositoryService.getRepository(Block);

      const BlockFloorListRepository: Repository<Block> =
        await this.tenantRepositoryService.getRepository(Block);

      // ZONE BLOCKS QUERY BUILDER.

      const queryBuilderBlockZoneList =
        BlockZoneListRepository.createQueryBuilder('Block');

      // Filter by type.
      queryBuilderBlockZoneList.where('Block.type = :type', {
        type: BLOCK_ENTITY_TYPE_ENUM.ZONE,
      });

      // Add relationships.
      queryBuilderBlockZoneList
        .leftJoinAndSelect('Block.zoneSpaces', 'zoneSpaces')
        .leftJoinAndSelect('zoneSpaces.subSpaces', 'zoneSpaces_subSpaces')
        .leftJoinAndSelect(
          'zoneSpaces_subSpaces.lockSlots',
          'zoneSpaces_lockSlots',
        )
        .leftJoinAndSelect('zoneSpaces_lockSlots.lock', 'zoneSpaces_locks');

      // ZONE FLOOR QUERY BUILDER.

      const queryBuilderBlockFloorList =
        BlockFloorListRepository.createQueryBuilder('Block');

      // Filter by type.
      queryBuilderBlockFloorList.where('Block.type = :type', {
        type: BLOCK_ENTITY_TYPE_ENUM.FLOOR,
      });

      // Add relationships.
      queryBuilderBlockFloorList
        .leftJoinAndSelect('Block.floorSpaces', 'floorSpaces')
        .leftJoinAndSelect('floorSpaces.subSpaces', 'floorSpaces_subSpaces')
        .leftJoinAndSelect(
          'floorSpaces_subSpaces.lockSlots',
          'floorSpaces_lockSlots',
        )
        .leftJoinAndSelect('floorSpaces_lockSlots.lock', 'floorSpaces_locks');

      // QUERY EXECUTION.
      let blockZoneList: Block[] = [];
      let blockFoorList: Block[] = [];

      if (!type || type === BLOCK_ENTITY_TYPE_ENUM.ZONE) {
        // blockZoneList = await queryBuilderBlockZoneList.getMany();
      }

      if (!type || type === BLOCK_ENTITY_TYPE_ENUM.FLOOR) {
        blockFoorList = await queryBuilderBlockFloorList.getMany();
      }

      // INFRASTRUCTURE.
      return {
        zones: blockZoneList.length ? blockZoneList : [],
        floors: blockFoorList.length ? blockFoorList : [],
      };
    } catch (error) {
      throw error;
    }
  }
}
