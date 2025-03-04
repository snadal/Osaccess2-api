import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Repository } from 'typeorm';

import { TenantRepositoryService } from 'src/modules/core/tenant/interceptor/tenant-repository.service';
import { PostMethodDto } from './post-method.dto';
import { Method } from '../../entities/method.entity';
import { GetBlockUseCase } from 'src/modules/core/block/queries/get-block/get-block.use-case';
import { Block } from 'src/modules/core/block/entities/block.entity';
import { User } from 'src/modules/core/user/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/user/queries/get-user/get-user.use-case';
import { GetSubSpaceUseCase } from 'src/modules/core/sub-space/queries/get-sub-space/get-sub-space.use-case';
import { Space } from 'src/modules/core/space/entities/space.entity';
import { SubSpace } from 'src/modules/core/sub-space/entities/sub-space.entity';
import { GetSpaceUseCase } from 'src/modules/core/space/queries/get-space/get-space.use-case';
import { PostKeyUseCase } from 'src/modules/core/key/commands/post-key/post-method-task.use-case';

@Injectable({ scope: Scope.REQUEST })
export class PostMethodUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly getBlockUseCase: GetBlockUseCase,
    private readonly getSpaceUseCase: GetSpaceUseCase,
    private readonly getSubSpaceUseCase: GetSubSpaceUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly postKeyUseCase: PostKeyUseCase,
  ) {}

  async execute(postMethodDto: PostMethodDto): Promise<any> {
    try {
      // DTO VALIDATION.

      //console.log('PostMethodUseCase with postMethodDto:', postMethodDto);

      // Descructure DTO fields.
      const {
        userCreatorId,
        userOwnerId,
        type,
        startAt,
        endAt,
        spaceList,
        subSpaceList,
        ...rest
      } = postMethodDto;

      // Validate the required fields.
      if (!userCreatorId || !userOwnerId || !type || !startAt || !endAt) {
        throw new BadRequestException(
          'Missing required fields. Please provide required fields.',
        );
      }

      // Check if startAt is before endAt.
      if (startAt >= endAt) {
        throw new BadRequestException(
          'The startAt date must be before the endAt date.',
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

      let building: Block = null;
      let floor: Block = null;
      //TODO.

      // SPACE AND SUBSPACE.

      // Ensure spaceList and subSpaceList are valid strings.
      const spaceListCleaned = spaceList || ''; // If undefined, initialize as an empty string.
      const subSpaceListCleaned = subSpaceList || ''; // Same here.

      // Convert spaceList to an array, cleaning up unwanted characters.
      const spaceListArray = spaceListCleaned
        .replace(/[\[\]\s]/g, '') // Remove brackets and whitespace.
        .split(',')
        .filter(id => id); // Filter out empty IDs.

      // Validate the spaceList array.
      if (!spaceListArray || spaceListArray.length === 0) {
        /* throw new BadRequestException(
          'The spaceList must have at least one valid ID.',
        ); */
        // Do nothing.
      }

      // Fetch Spaces.
      const spaceListEntities: Space[] = [];
      for (const spaceId of spaceListArray) {
        try {
          const space = await this.getSpaceUseCase.execute({
            id: spaceId,
            include: 'locks',
          });
          console.log('Space:', space);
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
        /* throw new BadRequestException(
          'The subSpaceList must have at least one valid ID.',
        ); */
        // Do nothing.
      }

      // Fetch SubSpaces.
      const subSpaceListEntities: SubSpace[] = [];
      for (const subSpaceId of subSpaceListArray) {
        try {
          const subSpace = await this.getSubSpaceUseCase.execute({
            id: subSpaceId,
            include: 'lockSlots',
          });
          console.log('SubSpace:', subSpace);
          subSpaceListEntities.push(subSpace);
        } catch (error) {
          throw new NotFoundException(
            `SubSpace with id ${subSpaceId} not found.`,
          );
        }
      }

      // REPOSITORY.

      // Retrieve the Method repository dynamically.
      const MethodRepository: Repository<Method> =
        await this.tenantRepositoryService.getRepository(Method);

      // Create the new Method.
      const createdMethod = MethodRepository.create(postMethodDto);

      // Assign User Creator and User Owner.
      createdMethod.userCreator = userCreator;
      createdMethod.userOwner = userOwner;

      // Assign Infrastructure fields.
      createdMethod.spaces = spaceListEntities;
      createdMethod.subSpaces = subSpaceListEntities;

      // Save the Method.
      const savedMethod = await MethodRepository.save(createdMethod);

      // CREATE METHOD TASKS.

      // Return the saved Method.
      return savedMethod;
    } catch (error) {
      throw error;
    }
  }
}
