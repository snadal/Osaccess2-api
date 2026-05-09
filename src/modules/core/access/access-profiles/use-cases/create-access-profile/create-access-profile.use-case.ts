import { Injectable, Scope } from '@nestjs/common';
import { Building } from 'src/modules/core/facilities/infrastructure/buildings/entities/building.entity';
import { ListBuildingsUseCase } from 'src/modules/core/facilities/infrastructure/buildings/use-cases/list-buildings/list-buildings.use-case';
import { Floor } from 'src/modules/core/facilities/infrastructure/floors/entities/floor.entity';
import { ListFloorsUseCase } from 'src/modules/core/facilities/infrastructure/floors/use-cases/list-floors/list-floors.use-case';
import { Space } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { ListSpacesUseCase } from 'src/modules/core/facilities/infrastructure/spaces/use-cases/list-spaces/list-spaces.use-case';
import { SubSpace } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { ListSubSpacesUseCase } from 'src/modules/core/facilities/infrastructure/sub-spaces/use-cases/list-sub-spaces/list-sub-spaces.use-case';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { ListUsersUseCase } from 'src/modules/core/iam/users/use-cases/list-users/list-users.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessProfile } from '../../entities/access-profile.entity';
import { CreateAccessProfileDto } from './create-access-profile.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateAccessProfileUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly listBuildingsUseCase: ListBuildingsUseCase,
    private readonly listFloorsUseCase: ListFloorsUseCase,
    private readonly listSpacesUseCase: ListSpacesUseCase,
    private readonly listSubSpacesUseCase: ListSubSpacesUseCase,
    private readonly listUsersUseCase: ListUsersUseCase,
  ) {}

  async execute(
    createAccessProfileDto: CreateAccessProfileDto,
  ): Promise<CommonSingleResponseDto<AccessProfile>> {
    // INPUT DESTRUCTURING

    const {
      name,
      buildingIds,
      floorIds,
      spaceIds,
      subSpaceIds,
      userIds,
      ...rest
    } = createAccessProfileDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      name,
    });

    // REPOSITORY

    const accessProfileRepository: Repository<AccessProfile> =
      await this.repositoryService.getRepository(AccessProfile);

    // CONFLICT VALIDATION (case-insensitive, only active accessProfiles)
    await RepositoryUtils.checkConflictByFieldName({
      repository: accessProfileRepository,
      value: name,
      fieldName: 'name',
      caseInsensitive: true,
      onlyActive: true,
      activeFieldName: 'isActive',
      logger: this.logger,
    });

    // GET ENTITIES BY IDs
    // Throws an error if any of the entities are not found.

    const buildings: Building[] = [];
    const floors: Floor[] = [];
    let spaces: Space[] = [];
    let subSpaces: SubSpace[] = [];
    let users: User[] = [];

    if (buildingIds?.length > 0) {
      const buildingsQuery = await this.listBuildingsUseCase.execute({
        ids: buildingIds,
        limit: 1000, // Get all buildings
      });
      buildings.push(...buildingsQuery.data);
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

    const createdAccessProfileModel = accessProfileRepository.create({
      name,
      ...rest,
    });

    // ASSIGN RELATIONS TO MODEL

    createdAccessProfileModel.buildings = buildings;
    createdAccessProfileModel.floors = floors;
    createdAccessProfileModel.spaces = spaces;
    createdAccessProfileModel.subSpaces = subSpaces;

    // SAVE NEW MODEL TO DATABASE

    const savedAccessProfile = await RepositoryUtils.save({
      repository: accessProfileRepository,
      entity: createdAccessProfileModel,
      operation: 'creating',
      logger: this.logger,
    });

    // ASSIGN USERS TO ACCESS_PROFILE
    // Since the relation is OneToMany, we need to update each user's accessProfileId

    if (users.length > 0) {
      const userRepository: Repository<User> =
        await this.repositoryService.getRepository(User);

      for (const user of users) {
        user.accessProfile = savedAccessProfile;
        await RepositoryUtils.save({
          repository: userRepository,
          entity: user,
          operation: 'updating',
          logger: this.logger,
        });
      }
    }

    // RESPONSE

    return { data: savedAccessProfile };
  }
}
