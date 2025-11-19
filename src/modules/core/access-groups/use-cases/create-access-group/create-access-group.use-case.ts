import { Injectable, Scope } from '@nestjs/common';
import { Floor } from 'src/modules/core/floors/entities/floor.entity';
import { ListFloorsUseCase } from 'src/modules/core/floors/use-cases/list-floors/list-floors.use-case';
import { Space } from 'src/modules/core/spaces/entities/space.entity';
import { ListSpacesUseCase } from 'src/modules/core/spaces/use-cases/list-spaces/list-spaces.use-case';
import { SubSpace } from 'src/modules/core/sub-spaces/entities/sub-space.entity';
import { ListSubSpacesUseCase } from 'src/modules/core/sub-spaces/use-cases/list-sub-spaces/list-sub-spaces.use-case';
import { User } from 'src/modules/core/users/entities/user.entity';
import { ListUsersUseCase } from 'src/modules/core/users/use-cases/list-users/list-users.use-case';
import { Zone } from 'src/modules/core/zones/entities/zone.entity';
import { ListZonesUseCase } from 'src/modules/core/zones/use-cases/list-zones/list-zones.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessGroup } from '../../entities/access-group.entity';
import { CreateAccessGroupDto } from './create-access-group.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateAccessGroupUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly listZonesUseCase: ListZonesUseCase,
    private readonly listFloorsUseCase: ListFloorsUseCase,
    private readonly listSpacesUseCase: ListSpacesUseCase,
    private readonly listSubSpacesUseCase: ListSubSpacesUseCase,
    private readonly listUsersUseCase: ListUsersUseCase,
  ) {}

  async execute(
    createAccessGroupDto: CreateAccessGroupDto,
  ): Promise<CommonSingleResponseDto<AccessGroup>> {
    // INPUT DESTRUCTURING

    const { name, zoneIds, floorIds, spaceIds, subSpaceIds, userIds, ...rest } =
      createAccessGroupDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      name,
    });

    // REPOSITORY

    const accessGroupRepository: Repository<AccessGroup> =
      await this.repositoryService.getRepository(AccessGroup);

    // CONFLICT VALIDATION

    await RepositoryUtils.checkConflictByFieldName({
      repository: accessGroupRepository,
      value: name,
      fieldName: 'name',
      logger: this.logger,
    });

    // GET ENTITIES BY IDs
    // Throws an error if any of the entities are not found.

    const zones: Zone[] = [];
    const floors: Floor[] = [];
    let spaces: Space[] = [];
    let subSpaces: SubSpace[] = [];
    let users: User[] = [];

    if (zoneIds?.length > 0) {
      const zonesQuery = await this.listZonesUseCase.execute({
        ids: zoneIds,
        limit: 1000, // Get all zones
      });
      zones.push(...zonesQuery.data);
    }

    if (floorIds?.length > 0) {
      const floorsQuery = await this.listFloorsUseCase.execute({
        ids: floorIds,
        limit: 1000, // Get all floors
      });
      floors.push(...floorsQuery.data);
    }

    if (spaceIds?.length > 0) {
      const spacesQuery = await this.listSpacesUseCase.execute({
        ids: spaceIds,
        limit: 1000, // Get all spaces
      });
      spaces = spacesQuery.data;
    }

    if (subSpaceIds?.length > 0) {
      const subSpacesQuery = await this.listSubSpacesUseCase.execute({
        ids: subSpaceIds,
        limit: 1000, // Get all subspaces
      });
      subSpaces = subSpacesQuery.data;
    }

    if (userIds?.length > 0) {
      const usersQuery = await this.listUsersUseCase.execute({
        ids: userIds,
        limit: 1000, // Get all users
      });
      users = usersQuery.data;
    }

    // CREATE MODEL

    const createdAccessGroupModel = accessGroupRepository.create({
      name,
      ...rest,
    });

    // ASSIGN RELATIONS TO MODEL

    createdAccessGroupModel.zones = zones;
    createdAccessGroupModel.floors = floors;
    createdAccessGroupModel.spaces = spaces;
    createdAccessGroupModel.subSpaces = subSpaces;

    // SAVE NEW MODEL TO DATABASE

    const savedAccessGroup = await RepositoryUtils.save({
      repository: accessGroupRepository,
      entity: createdAccessGroupModel,
      operation: 'creating',
      logger: this.logger,
    });

    // ASSIGN USERS TO ACCESS GROUP
    // Since the relation is OneToMany, we need to update each user's accessGroupId

    if (users.length > 0) {
      const userRepository: Repository<User> =
        await this.repositoryService.getRepository(User);

      for (const user of users) {
        user.accessGroup = savedAccessGroup;
        await RepositoryUtils.save({
          repository: userRepository,
          entity: user,
          operation: 'updating',
          logger: this.logger,
        });
      }
    }

    // RESPONSE

    return { data: savedAccessGroup };
  }
}
