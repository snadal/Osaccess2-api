import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { PostPermissionDto } from './post-permission.dto';
import { Permission } from '../../entities/permission.entity';
import { GetPermissionUseCase } from '../../queries/get-permission/get-permission.use-case';
import { GetBlockUseCase } from 'src/modules/core/block/queries/get-block/get-block.use-case';
import { Block } from 'src/modules/core/block/entities/block.entity';
import { User } from 'src/modules/core/user/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/user/queries/get-user/get-user.use-case';
import { GetSubSpaceUseCase } from 'src/modules/core/sub-space/queries/get-sub-space/get-sub-space.use-case';
import { GetSpaceUseCase } from 'src/modules/core/space/queries/get-space/get-space.use-case';
import { Space } from 'src/modules/core/space/entities/space.entity';
import { SubSpace } from 'src/modules/core/sub-space/entities/sub-space.entity';

@Injectable({ scope: Scope.REQUEST })
export class PostPermissionUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly getPermissionUseCase: GetPermissionUseCase,
    private readonly getBlockUseCase: GetBlockUseCase,
    private readonly getSpaceUseCase: GetSpaceUseCase,
    private readonly getSubSpaceUseCase: GetSubSpaceUseCase,
    private readonly getUserUseCase: GetUserUseCase,
  ) {}

  async execute(postPermissionDto: PostPermissionDto): Promise<any> {
    try {
      // DTO VALIDATION.

      //console.log('PostPermissionUseCase with postPermissionDto:', postPermissionDto);

      // Descructure DTO fields.
      const {
        userCreatorId,
        userOwnerId,
        type,
        validFrom,
        validTo,
        blockIds,
        spaceIds,
        subSpaceIds,
        ...rest
      } = postPermissionDto;

      // Validate the required fields.
      if (!userCreatorId || !userOwnerId || !type || !validFrom || !validTo) {
        throw new BadRequestException(
          'Missing required fields. Please provide required fields.',
        );
      }

      // Check if validFrom is before validTo.
      if (validFrom >= validTo) {
        throw new BadRequestException(
          'The validFrom date must be before the validTo date.',
        );
      }

      // USER CREATOR AND USER OWNER.

      let userCreator: User = null;
      let userOwner: User = null;

      try {
        userCreator = await this.getUserUseCase.execute({ id: userCreatorId });
      } catch (error) {
        throw new NotFoundException(
          `User Creator with id ${userCreatorId} not found.`,
        );
      }

      try {
        userOwner = await this.getUserUseCase.execute({ id: userOwnerId });
      } catch (error) {
        throw new NotFoundException(
          `User Owner with id ${userOwnerId} not found.`,
        );
      }

      // BUILDING AND FLOOR.

      let block: Block = null;
      //TODO.

      // SPACE AND SUBSPACE.

      return null;

      // Ensure spaceList and subSpaceList are valid strings.
      /* const spaceListCleaned = spaceList || ''; // If undefined, initialize as an empty string.
      const subSpaceListCleaned = subSpaceList || ''; // Same here.

      // Convert spaceList to an array, cleaning up unwanted characters.
      const spaceListArray = spaceListCleaned
        .replace(/[\[\]\s]/g, '') // Remove brackets and whitespace.
        .split(',')
        .filter(id => id); // Filter out empty IDs.

      // Validate the spaceList array.
      if (!spaceListArray || spaceListArray.length === 0) {
         throw new BadRequestException(
          'The spaceList must have at least one valid ID.',
        ); 
        // Do nothing.
      }

      // Fetch Spaces.
      const spaceListEntities: Space[] = [];
      for (const spaceId of spaceListArray) {
        try {
          const space = await this.getSpaceUseCase.execute({
            id: spaceId,
          });
          spaceListEntities.push(space);
        } catch (error) {
          throw new NotFoundException(`Space with id ${spaceId} not found.`);
        }
      }

      // Convert subSpaceList to an array, cleaning up unwanted characters.
      const subSpaceListArray = subSpaceListCleaned
        .replace(/[\[\]\s]/g, '') // Remove brackets and whitespace.
        .split(',')
        .filter(id => id); // Filter out empty IDs.

      // Validate the subSpaceList array.
      if (!subSpaceListArray || subSpaceListArray.length === 0) {
         throw new BadRequestException(
          'The subSpaceList must have at least one valid ID.',
        ); 
        // Do nothing.
      }

      // Fetch SubSpaces.
      const subSpaceListEntities: SubSpace[] = [];
      for (const subSpaceId of subSpaceListArray) {
        try {
          const subSpace = await this.getSubSpaceUseCase.execute({
            id: subSpaceId,
          });
          subSpaceListEntities.push(subSpace);
        } catch (error) {
          throw new NotFoundException(
            `SubSpace with id ${subSpaceId} not found.`,
          );
        }
      } */

      // REPOSITORY.

      // Retrieve the Permission repository dynamically.
      const PermissionRepository: Repository<Permission> =
        await this.tenantRepositoryService.getRepository(Permission);

      // Create the new Permission.
      const createdPermission = PermissionRepository.create(postPermissionDto);

      // Set User Creator and User Owner.
      //createdPermission.userCreator = userCreator;
      //createdPermission.userOwner = userOwner;

      // Set Infrastructure fields.
      //createdPermission.spaces = spaceListEntities;
      //createdPermission.subSpaces = subSpaceListEntities;

      // Save the Permission.
      const savedPermission =
        await PermissionRepository.save(createdPermission);

      // Return the saved Permission.
      return savedPermission;
    } catch (error) {
      throw error;
    }
  }
}
