import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Building } from 'src/modules/core/buildings/entities/building.entity';
import { ListBuildingsUseCase } from 'src/modules/core/buildings/use-cases/list-buildings/list-buildings.use-case';
import { Floor } from 'src/modules/core/floors/entities/floor.entity';
import { ListFloorsUseCase } from 'src/modules/core/floors/use-cases/list-floors/list-floors.use-case';
import { Space } from 'src/modules/core/spaces/entities/space.entity';
import { ListSpacesUseCase } from 'src/modules/core/spaces/use-cases/list-spaces/list-spaces.use-case';
import { SubSpace } from 'src/modules/core/sub-spaces/entities/sub-space.entity';
import { ListSubSpacesUseCase } from 'src/modules/core/sub-spaces/use-cases/list-sub-spaces/list-sub-spaces.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Permission } from '../../entities/permission.entity';
import { GetPermissionUseCase } from '../get-permission/get-permission.use-case';
import { UpdatePermissionDto } from './update-permission.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdatePermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getPermissionUseCase: GetPermissionUseCase,
    private readonly listBuildingsUseCase: ListBuildingsUseCase,
    private readonly listFloorsUseCase: ListFloorsUseCase,
    private readonly listSpacesUseCase: ListSpacesUseCase,
    private readonly listSubSpacesUseCase: ListSubSpacesUseCase,
  ) {}

  async execute(
    updatePermissionDto: UpdatePermissionDto,
  ): Promise<CommonSingleResponseDto<Permission>> {
    // INPUT DESTRUCTURING

    const {
      id,
      buildingIds,
      floorIds,
      spaceIds,
      subSpaceIds,
      ...restUpdateData
    } = updatePermissionDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING PERMISSION

    let existingPermission: Permission;
    try {
      const response = await this.getPermissionUseCase.execute({ id });
      existingPermission = response.data;
    } catch (error) {
      this.logger.warn('PUT /permissions', error.message);
      throw new NotFoundException('Permission not found.');
    }

    // CHECK THAT THERE IS DATA TO UPDATE

    if (
      Object.keys(restUpdateData).length === 0 &&
      !buildingIds &&
      !floorIds &&
      !spaceIds &&
      !subSpaceIds
    ) {
      return {
        data: existingPermission,
      };
    }

    // REPOSITORY

    const permissionRepository: Repository<Permission> =
      await this.repositoryService.getRepository(Permission);

    // GET ENTITIES BY IDs (if provided)
    // Throws an error if any of the entities are not found.

    let buildings: Building[] = existingPermission.buildings || [];
    let floors: Floor[] = existingPermission.floors || [];
    let spaces: Space[] = existingPermission.spaces || [];
    let subSpaces: SubSpace[] = existingPermission.subSpaces || [];

    // If buildingIds is provided, replace buildings
    if (buildingIds !== undefined) {
      if (buildingIds.length > 0) {
        const buildingsQuery = await this.listBuildingsUseCase.execute({
          ids: buildingIds,
          limit: 1000, // Get all buildings
        });
        buildings = buildingsQuery.data;
      } else {
        buildings = [];
      }
    }

    // If floorIds is provided, replace floors
    if (floorIds !== undefined) {
      if (floorIds.length > 0) {
        const floorsQuery = await this.listFloorsUseCase.execute({
          ids: floorIds,
          limit: 1000, // Get all floors
        });
        floors = floorsQuery.data;
      } else {
        floors = [];
      }
    }

    // If spaceIds is provided, replace spaces
    if (spaceIds !== undefined) {
      if (spaceIds.length > 0) {
        const spacesQuery = await this.listSpacesUseCase.execute({
          ids: spaceIds,
          limit: 1000, // Get all spaces
        });
        spaces = spacesQuery.data;
      } else {
        spaces = [];
      }
    }

    // If subSpaceIds is provided, replace subspaces
    if (subSpaceIds !== undefined) {
      if (subSpaceIds.length > 0) {
        const subSpacesQuery = await this.listSubSpacesUseCase.execute({
          ids: subSpaceIds,
          limit: 1000, // Get all subspaces
        });
        subSpaces = subSpacesQuery.data;
      } else {
        subSpaces = [];
      }
    }

    // UPDATE

    const updatedPermissionModel = {
      ...existingPermission,
      ...restUpdateData,
      buildings,
      floors,
      spaces,
      subSpaces,
    } as Permission;

    const updatedPermission = await RepositoryUtils.save({
      repository: permissionRepository,
      entity: updatedPermissionModel,
      operation: 'updating',
      logger: this.logger,
    });

    // RESPONSE

    return { data: updatedPermission };
  }
}
